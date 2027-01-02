"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { formatGoalMetricNumber } from "@/features/goals/progress";
import { goalSchema } from "@/features/goals/schemas";
import { logWorkspaceActivityEvent } from "@/features/people/activity-log";
import {
  blankToNull,
  numberOrNull,
  optionalDate,
  optionalUuid,
} from "@/features/quick-actions/schemas/shared";
import {
  friendlyDbError,
  getActionContext,
  mapIssues,
  runCreate,
} from "@/features/quick-actions/server/context";
import type { ActionResult } from "@/features/quick-actions/types/quick-actions";

export async function createGoalAction(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  return runCreate(goalSchema, input, async (ctx, v) => {
    const resolvedVisibility =
      v.ownership === "shared" ? "shared" : v.visibility;

    const { data: goal, error } = await ctx.supabase
      .from("goals")
      .insert({
        workspace_id: ctx.workspaceId,
        created_by: ctx.userId,
        ownership: v.ownership,
        participant_ids: v.ownership === "shared" ? v.participantIds : [],
        title: v.title,
        description: blankToNull(v.description),
        category: v.category,
        desired_outcome: blankToNull(v.desiredOutcome),
        goal_type: v.goalType,
        target_value:
          v.goalType === "measurable" ? numberOrNull(v.targetValue) : null,
        unit: v.goalType === "measurable" ? blankToNull(v.unit) : null,
        start_date: blankToNull(v.startDate),
        target_date: blankToNull(v.targetDate),
        priority: v.priority,
        status: v.status,
        health: v.health,
        visibility: resolvedVisibility,
      })
      .select("id")
      .single();

    if (error || !goal) {
      return {
        ok: false,
        error: friendlyDbError(error?.message ?? "Could not create goal."),
      };
    }

    const cleanedMilestones = v.milestones
      .map((m) => ({
        title: m.title.trim(),
        responsibleMode:
          v.ownership === "shared" ? m.responsibleMode : ("user" as const),
        responsibleUserId:
          v.ownership === "shared"
            ? m.responsibleMode === "user"
              ? blankToNull(m.responsibleUserId) ?? ctx.userId
              : null
            : ctx.userId,
      }))
      .filter((m) => m.title.length > 0);

    if (cleanedMilestones.length > 0) {
      const { error: mErr } = await ctx.supabase
        .from("goal_milestones")
        .insert(
          cleanedMilestones.map((m, position) => ({
            goal_id: goal.id,
            title: m.title,
            position,
            responsible_mode: m.responsibleMode,
            responsible_user_id: m.responsibleUserId,
          })),
        );
      if (mErr) {
        return {
          ok: false,
          error: `Goal saved, but milestones failed: ${friendlyDbError(mErr.message)}`,
        };
      }
    }

    if (resolvedVisibility === "shared") {
      await logWorkspaceActivityEvent({
        supabase: ctx.supabase,
        workspaceId: ctx.workspaceId,
        actorId: ctx.userId,
        eventType: "shared_goal_created",
        entityType: "goal",
        entityId: goal.id,
        summary: `Created shared goal "${v.title}".`,
      });
    }

    return { ok: true, data: { id: goal.id } };
  });
}

const goalLifecycleStatusEnum = z.enum([
  "not_started",
  "in_progress",
  "paused",
  "completed",
]);

const updateGoalProgressSchema = z.object({
  goalId: z.string().uuid("Invalid goal ID."),
  status: goalLifecycleStatusEnum.optional(),
  health: z.enum(["on_track", "at_risk"]).optional(),
  progressPercent: z
    .number()
    .min(0, "Progress cannot be below 0%.")
    .max(100, "Progress cannot exceed 100%.")
    .optional(),
  currentValue: z
    .number()
    .min(0, "Current progress cannot be negative.")
    .optional(),
  targetValue: z
    .number()
    .positive("Target value must be greater than zero.")
    .optional(),
  unit: z.string().trim().max(40, "Keep the unit under 40 characters.").optional(),
  note: z.string().trim().max(200, "Keep the update note under 200 characters.").optional(),
});

export type UpdateGoalProgressInput = z.infer<typeof updateGoalProgressSchema>;

const STATUS_LABELS: Record<z.infer<typeof goalLifecycleStatusEnum>, string> = {
  not_started: "not started",
  in_progress: "in progress",
  paused: "paused",
  completed: "completed",
};

export async function updateGoalProgressAction(
  input: UpdateGoalProgressInput,
): Promise<
  ActionResult<{
    status: z.infer<typeof goalLifecycleStatusEnum>;
    health: "on_track" | "at_risk";
    progressPercent: number;
    currentValue: number;
  }>
> {
  const parsed = updateGoalProgressSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, fieldErrors: mapIssues(parsed.error.issues) };
  }

  const resolved = await getActionContext();
  if (!resolved.ok) return { ok: false, error: resolved.error };
  const { supabase, userId, workspaceId } = resolved.ctx;
  const v = parsed.data;

  const { data: goal, error: fetchError } = await supabase
    .from("goals")
    .select(
      "id, title, goal_type, current_value, target_value, unit, status, health, visibility",
    )
    .eq("id", v.goalId)
    .eq("workspace_id", workspaceId)
    .maybeSingle();

  if (fetchError || !goal) {
    return {
      ok: false,
      error: friendlyDbError(
        fetchError?.message ?? "Goal not found or not accessible.",
      ),
    };
  }

  const nextGoalType =
    v.targetValue !== undefined ? "measurable" : goal.goal_type;
  const nextTargetValue =
    v.targetValue !== undefined
      ? v.targetValue
      : goal.target_value !== null
        ? Number(goal.target_value)
        : null;
  const nextUnit =
    nextGoalType === "measurable"
      ? v.unit !== undefined
        ? blankToNull(v.unit)
        : goal.unit
      : null;

  let nextCurrentValue = Number(goal.current_value) || 0;

  if (v.currentValue !== undefined) {
    nextCurrentValue =
      nextGoalType === "measurable"
        ? Math.max(0, Number(v.currentValue.toFixed(2)))
        : Math.min(100, Math.max(0, Math.round(v.currentValue)));
  } else if (v.progressPercent !== undefined) {
    const clampedPct = Math.min(100, Math.max(0, v.progressPercent));
    if (
      nextGoalType === "measurable" &&
      nextTargetValue &&
      nextTargetValue > 0
    ) {
      nextCurrentValue = Number(
        ((clampedPct / 100) * nextTargetValue).toFixed(2),
      );
    } else {
      nextCurrentValue = Math.round(clampedPct);
    }
  } else if (v.status === "completed" && goal.status !== "completed") {
    if (
      nextGoalType === "measurable" &&
      nextTargetValue &&
      nextTargetValue > 0
    ) {
      nextCurrentValue = Math.max(nextCurrentValue, nextTargetValue);
    } else {
      nextCurrentValue = 100;
    }
  } else if (v.status === "not_started") {
    nextCurrentValue = 0;
  }

  const computedPct =
    nextGoalType === "measurable" && nextTargetValue && nextTargetValue > 0
      ? Math.min(
          100,
          Math.max(0, Math.round((nextCurrentValue / nextTargetValue) * 100)),
        )
      : Math.min(100, Math.max(0, Math.round(nextCurrentValue)));

  const currentStatus: z.infer<typeof goalLifecycleStatusEnum> =
    goal.status === "in_progress" ||
    goal.status === "paused" ||
    goal.status === "completed"
      ? goal.status
      : "not_started";

  let nextStatus: z.infer<typeof goalLifecycleStatusEnum>;
  if (v.status !== undefined) {
    nextStatus = v.status;
  } else if (computedPct >= 100) {
    nextStatus = "completed";
  } else if (computedPct > 0) {
    nextStatus = "in_progress";
  } else if (currentStatus === "completed") {
    nextStatus = "in_progress";
  } else {
    nextStatus = currentStatus;
  }

  const nextHealth: "on_track" | "at_risk" =
    v.health ?? (goal.health === "at_risk" ? "at_risk" : "on_track");

  const { error: updateError } = await supabase
    .from("goals")
    .update({
      goal_type: nextGoalType,
      target_value: nextTargetValue,
      current_value: nextCurrentValue,
      unit: nextUnit,
      status: nextStatus,
      health: nextHealth,
    })
    .eq("id", goal.id)
    .eq("workspace_id", workspaceId);

  if (updateError) {
    return { ok: false, error: friendlyDbError(updateError.message) };
  }

  if (goal.visibility === "shared") {
    const progressSummary =
      nextGoalType === "measurable" && nextTargetValue
        ? `${formatGoalMetricNumber(nextCurrentValue)}/${formatGoalMetricNumber(nextTargetValue)}${
            nextUnit ? ` ${nextUnit}` : ""
          } (${computedPct}%)`
        : `${computedPct}%`;
    const cleanNote = v.note?.trim();
    const baseSummary =
      nextStatus !== currentStatus
        ? `Marked shared goal "${goal.title}" as ${STATUS_LABELS[nextStatus]} (${progressSummary})`
        : `Updated progress on shared goal "${goal.title}" to ${progressSummary}`;
    const fullSummary = cleanNote
      ? `${baseSummary} — ${cleanNote}`.slice(0, 295)
      : `${baseSummary}.`;

    await logWorkspaceActivityEvent({
      supabase,
      workspaceId,
      actorId: userId,
      eventType: "shared_goal_updated",
      entityType: "goal",
      entityId: goal.id,
      summary: fullSummary,
    });
  }

  revalidatePath("/goals");
  revalidatePath("/dashboard");
  revalidatePath("/people");
  revalidatePath("/", "layout");

  return {
    ok: true,
    data: {
      status: nextStatus,
      health: nextHealth,
      progressPercent: computedPct,
      currentValue: nextCurrentValue,
    },
  };
}

const addGoalMilestoneSchema = z.object({
  goalId: z.string().uuid("Invalid goal ID."),
  title: z
    .string()
    .trim()
    .min(1, "Enter a milestone title.")
    .max(140, "Keep the milestone under 140 characters."),
  dueDate: optionalDate,
  responsibleMode: z.enum(["user", "shared"]),
  responsibleUserId: optionalUuid,
});

export async function addGoalMilestoneAction(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const parsed = addGoalMilestoneSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, fieldErrors: mapIssues(parsed.error.issues) };
  }

  const resolved = await getActionContext();
  if (!resolved.ok) return { ok: false, error: resolved.error };
  const { supabase, userId, workspaceId } = resolved.ctx;
  const v = parsed.data;

  const { data: goal, error: goalErr } = await supabase
    .from("goals")
    .select("id, title, ownership, visibility")
    .eq("id", v.goalId)
    .eq("workspace_id", workspaceId)
    .maybeSingle();

  if (goalErr || !goal) {
    return {
      ok: false,
      error: friendlyDbError(
        goalErr?.message ?? "Goal not found or not accessible.",
      ),
    };
  }

  const { data: lastMs } = await supabase
    .from("goal_milestones")
    .select("position")
    .eq("goal_id", goal.id)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();

  const nextPosition = (lastMs?.position ?? -1) + 1;
  const isShared = goal.ownership === "shared" || goal.visibility === "shared";
  const responsibleMode = isShared ? v.responsibleMode : "user";
  const responsibleUserId =
    responsibleMode === "user"
      ? blankToNull(v.responsibleUserId) ?? userId
      : null;

  const { data: created, error: insertErr } = await supabase
    .from("goal_milestones")
    .insert({
      goal_id: goal.id,
      title: v.title,
      due_date: blankToNull(v.dueDate),
      position: nextPosition,
      responsible_mode: responsibleMode,
      responsible_user_id: responsibleUserId,
    })
    .select("id")
    .single();

  if (insertErr || !created) {
    return {
      ok: false,
      error: friendlyDbError(insertErr?.message ?? "Could not add milestone."),
    };
  }

  if (goal.visibility === "shared") {
    await logWorkspaceActivityEvent({
      supabase,
      workspaceId,
      actorId: userId,
      eventType: "shared_goal_updated",
      entityType: "goal",
      entityId: goal.id,
      summary: `Added milestone "${v.title}" to shared goal "${goal.title}".`,
    });
  }

  revalidatePath("/goals");
  revalidatePath("/dashboard");
  revalidatePath("/people");
  return { ok: true, data: { id: created.id } };
}
