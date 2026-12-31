"use server";

import { goalSchema } from "@/features/goals/schemas";
import { logWorkspaceActivityEvent } from "@/features/people/activity-log";
import {
  blankToNull,
  numberOrNull,
} from "@/features/quick-actions/schemas/shared";
import {
  friendlyDbError,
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
