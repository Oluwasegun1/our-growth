"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { logWorkspaceActivityEvent } from "@/features/people/activity-log";
import {
  blankToNull,
  requiredDate,
  visibilitySchema,
} from "@/features/quick-actions/schemas/shared";
import {
  friendlyDbError,
  getActionContext,
  mapIssues,
} from "@/features/quick-actions/server/context";
import type { ActionResult } from "@/features/quick-actions/types/quick-actions";
import type { VisibilityScope } from "@/types/domain";

const savingsTxSchema = z.object({
  savingsGoalId: z.string().uuid("Select a valid savings goal."),
  contributorId: z.string().uuid("Select who made this entry."),
  entryType: z.enum(["contribution", "withdrawal", "adjustment"]),
  amount: z
    .string()
    .refine(
      (v) => v.trim() !== "" && Number.isFinite(Number(v)) && Number(v) > 0,
      "Enter an amount greater than zero.",
    ),
  transactionDate: requiredDate("Choose the date."),
  reference: z.string().trim().max(140),
  description: z.string().trim().max(1000),
  confirmationStatus: z.enum(["pending", "confirmed"]),
});

export async function recordSavingsTransactionAction(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const parsed = savingsTxSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, fieldErrors: mapIssues(parsed.error.issues) };
  }

  const resolved = await getActionContext();
  if (!resolved.ok) return { ok: false, error: resolved.error };
  const { supabase, userId, workspaceId } = resolved.ctx;
  const v = parsed.data;

  const { data: goal } = await supabase
    .from("savings_goals")
    .select("id, name, currency, visibility")
    .eq("id", v.savingsGoalId)
    .eq("workspace_id", workspaceId)
    .maybeSingle();

  if (!goal) {
    return { ok: false, error: "Savings goal not found or not accessible." };
  }

  const amountNum = Number(v.amount);
  const { data: created, error } = await supabase
    .from("savings_transactions")
    .insert({
      savings_goal_id: v.savingsGoalId,
      workspace_id: workspaceId,
      recorded_by: userId,
      contributor_id: v.contributorId,
      entry_type: v.entryType,
      amount: amountNum,
      transaction_date: v.transactionDate,
      reference: blankToNull(v.reference),
      description: blankToNull(v.description),
      confirmation_status: v.confirmationStatus,
      confirmed_by: v.confirmationStatus === "confirmed" ? userId : null,
      confirmed_at:
        v.confirmationStatus === "confirmed" ? new Date().toISOString() : null,
    })
    .select("id")
    .single();

  if (error || !created) {
    return {
      ok: false,
      error: friendlyDbError(error?.message ?? "Could not record transaction."),
    };
  }

  if (goal.visibility === "shared") {
    const verb =
      v.entryType === "contribution"
        ? "recorded a contribution"
        : v.entryType === "withdrawal"
          ? "recorded a withdrawal"
          : "recorded an adjustment";
    await logWorkspaceActivityEvent({
      supabase,
      workspaceId,
      actorId: userId,
      eventType: "savings_contribution_recorded",
      entityType: "savings_goal",
      entityId: goal.id,
      summary: `${verb} of ${goal.currency} ${amountNum.toLocaleString()} on "${goal.name}".`,
    });
  }

  revalidatePath("/plans");
  revalidatePath("/goals");
  revalidatePath("/people");
  return { ok: true, data: { id: created.id } };
}

export async function confirmSavingsTransactionAction(
  transactionId: string,
): Promise<ActionResult> {
  if (!transactionId) return { ok: false, error: "Invalid transaction ID." };
  const resolved = await getActionContext();
  if (!resolved.ok) return { ok: false, error: resolved.error };
  const { supabase, userId, workspaceId } = resolved.ctx;

  const { data: tx, error } = await supabase
    .from("savings_transactions")
    .update({
      confirmation_status: "confirmed",
      confirmed_by: userId,
      confirmed_at: new Date().toISOString(),
    })
    .eq("id", transactionId)
    .select("id, savings_goal_id, amount")
    .maybeSingle();

  if (error || !tx) {
    return {
      ok: false,
      error: friendlyDbError(error?.message ?? "Could not confirm entry."),
    };
  }

  const { data: goal } = await supabase
    .from("savings_goals")
    .select("id, name, currency, visibility")
    .eq("id", tx.savings_goal_id)
    .maybeSingle();

  if (goal?.visibility === "shared") {
    await logWorkspaceActivityEvent({
      supabase,
      workspaceId,
      actorId: userId,
      eventType: "savings_transaction_confirmed",
      entityType: "savings_goal",
      entityId: goal.id,
      summary: `Confirmed ${goal.currency} ${Number(tx.amount).toLocaleString()} entry on "${goal.name}".`,
    });
  }

  revalidatePath("/plans");
  revalidatePath("/people");
  return { ok: true };
}

export async function toggleGoalMilestoneAction(
  milestoneId: string,
  completed: boolean,
): Promise<ActionResult> {
  if (!milestoneId) return { ok: false, error: "Invalid milestone ID." };
  const resolved = await getActionContext();
  if (!resolved.ok) return { ok: false, error: resolved.error };
  const { supabase, userId, workspaceId } = resolved.ctx;

  const { data: ms, error } = await supabase
    .from("goal_milestones")
    .update({
      completed,
      completed_at: completed ? new Date().toISOString() : null,
      completed_by: completed ? userId : null,
    })
    .eq("id", milestoneId)
    .select("id, title, goal_id")
    .maybeSingle();

  if (error || !ms) {
    return {
      ok: false,
      error: friendlyDbError(error?.message ?? "Could not update milestone."),
    };
  }

  const [{ data: goal }, { data: allMilestones }] = await Promise.all([
    supabase
      .from("goals")
      .select("id, title, visibility, goal_type, status")
      .eq("id", ms.goal_id)
      .maybeSingle(),
    supabase
      .from("goal_milestones")
      .select("id, completed")
      .eq("goal_id", ms.goal_id),
  ]);

  if (goal) {
    const milestonesList = allMilestones ?? [];
    const totalCount = milestonesList.length;
    const completedCount = milestonesList.filter((m) => m.completed).length;

    const goalPatch: { status?: string; current_value?: number } = {};
    if (completed && goal.status === "not_started") {
      goalPatch.status = "in_progress";
    }
    if (goal.goal_type === "qualitative" && totalCount > 0) {
      goalPatch.current_value = Math.round((completedCount / totalCount) * 100);
    }

    if (Object.keys(goalPatch).length > 0) {
      await supabase.from("goals").update(goalPatch).eq("id", goal.id);
    }

    if (completed && goal.visibility === "shared") {
      await logWorkspaceActivityEvent({
        supabase,
        workspaceId,
        actorId: userId,
        eventType: "milestone_completed",
        entityType: "goal",
        entityId: goal.id,
        summary: `Completed milestone "${ms.title}" on shared goal "${goal.title}".`,
      });
    }
  }

  revalidatePath("/goals");
  revalidatePath("/dashboard");
  revalidatePath("/people");
  return { ok: true };
}

export async function toggleProjectItemAction(
  itemId: string,
  completed: boolean,
): Promise<ActionResult> {
  if (!itemId) return { ok: false, error: "Invalid project item." };
  const resolved = await getActionContext();
  if (!resolved.ok) return { ok: false, error: resolved.error };
  const { supabase, userId, workspaceId } = resolved.ctx;

  const { data: item, error } = await supabase
    .from("project_items")
    .update({
      completed,
      completed_at: completed ? new Date().toISOString() : null,
    })
    .eq("id", itemId)
    .select("id, title, project_id, kind")
    .maybeSingle();

  if (error || !item) {
    return {
      ok: false,
      error: friendlyDbError(error?.message ?? "Could not update item."),
    };
  }

  if (completed) {
    const { data: proj } = await supabase
      .from("projects")
      .select("id, name, visibility")
      .eq("id", item.project_id)
      .maybeSingle();

    if (proj?.visibility === "shared") {
      await logWorkspaceActivityEvent({
        supabase,
        workspaceId,
        actorId: userId,
        eventType: "shared_project_updated",
        entityType: "project",
        entityId: proj.id,
        summary: `Completed ${item.kind} "${item.title}" in "${proj.name}".`,
      });
    }
  }

  revalidatePath("/plans");
  revalidatePath("/people");
  return { ok: true };
}

export async function updateActivityStatusOrDateAction(input: {
  activityId: string;
  status: "planned" | "in_progress" | "completed" | "rescheduled" | "cancelled";
  newDate?: string;
}): Promise<ActionResult> {
  const resolved = await getActionContext();
  if (!resolved.ok) return { ok: false, error: resolved.error };
  const { supabase, userId, workspaceId } = resolved.ctx;

  const patch: { status: string; activity_date?: string } = {
    status: input.status,
  };
  if (input.newDate && /^\d{4}-\d{2}-\d{2}$/.test(input.newDate)) {
    patch.activity_date = input.newDate;
  }

  const { data: act, error } = await supabase
    .from("activities")
    .update(patch)
    .eq("id", input.activityId)
    .select("id, title, visibility, activity_date")
    .maybeSingle();

  if (error || !act) {
    return {
      ok: false,
      error: friendlyDbError(error?.message ?? "Could not update activity."),
    };
  }

  if (act.visibility === "shared") {
    if (input.status === "rescheduled" || input.newDate) {
      await logWorkspaceActivityEvent({
        supabase,
        workspaceId,
        actorId: userId,
        eventType: "shared_activity_rescheduled",
        entityType: "activity",
        entityId: act.id,
        summary: `Rescheduled shared activity "${act.title}" to ${act.activity_date}.`,
      });
    } else if (input.status === "completed") {
      await logWorkspaceActivityEvent({
        supabase,
        workspaceId,
        actorId: userId,
        eventType: "shared_activity_completed",
        entityType: "activity",
        entityId: act.id,
        summary: `Completed shared activity "${act.title}".`,
      });
    }
  }

  revalidatePath("/calendar");
  revalidatePath("/dashboard");
  revalidatePath("/people");
  return { ok: true };
}

export async function archiveSharedRecordAction(input: {
  entityType: "goal" | "project" | "savings_goal";
  entityId: string;
}): Promise<ActionResult> {
  const resolved = await getActionContext();
  if (!resolved.ok) return { ok: false, error: resolved.error };
  const { supabase, userId, workspaceId } = resolved.ctx;

  let label = "";
  let visibility = "private";

  if (input.entityType === "goal") {
    const { data, error } = await supabase
      .from("goals")
      .update({ status: "cancelled" })
      .eq("id", input.entityId)
      .select("title, visibility")
      .maybeSingle();
    if (error || !data) {
      return { ok: false, error: error?.message ?? "Could not archive goal." };
    }
    label = data.title;
    visibility = data.visibility;
  } else if (input.entityType === "project") {
    const { data, error } = await supabase
      .from("projects")
      .update({ status: "cancelled" })
      .eq("id", input.entityId)
      .select("name, visibility")
      .maybeSingle();
    if (error || !data) {
      return {
        ok: false,
        error: error?.message ?? "Could not archive project.",
      };
    }
    label = data.name;
    visibility = data.visibility;
  } else {
    const { data, error } = await supabase
      .from("savings_goals")
      .update({ status: "cancelled" })
      .eq("id", input.entityId)
      .select("name, visibility")
      .maybeSingle();
    if (error || !data) {
      return {
        ok: false,
        error: error?.message ?? "Could not archive savings goal.",
      };
    }
    label = data.name;
    visibility = data.visibility;
  }

  if (visibility === "shared") {
    await logWorkspaceActivityEvent({
      supabase,
      workspaceId,
      actorId: userId,
      eventType: "shared_record_archived",
      entityType: input.entityType,
      entityId: input.entityId,
      summary: `Archived shared ${input.entityType.replace("_", " ")} "${label}".`,
    });
  }

  revalidatePath("/goals");
  revalidatePath("/plans");
  revalidatePath("/dashboard");
  revalidatePath("/people");
  return { ok: true };
}

export async function updateRecordVisibilityAction(input: {
  table: "goals" | "commitments" | "activities" | "projects" | "savings_goals";
  id: string;
  visibility: VisibilityScope;
}): Promise<ActionResult> {
  const parsedVis = visibilitySchema.safeParse(input.visibility);
  if (!parsedVis.success) {
    return { ok: false, error: "Invalid visibility scope." };
  }

  const resolved = await getActionContext();
  if (!resolved.ok) return { ok: false, error: resolved.error };
  const { supabase } = resolved.ctx;

  const { error } = await supabase
    .from(input.table)
    .update({ visibility: parsedVis.data })
    .eq("id", input.id);

  if (error) {
    return { ok: false, error: friendlyDbError(error.message) };
  }

  revalidatePath("/", "layout");
  return { ok: true };
}

export async function updatePrivacyPreferencesAction(input: {
  defaultVisibility: VisibilityScope;
}): Promise<ActionResult> {
  const parsedVis = visibilitySchema.safeParse(input.defaultVisibility);
  if (!parsedVis.success) {
    return { ok: false, error: "Invalid visibility option." };
  }

  const resolved = await getActionContext();
  if (!resolved.ok) return { ok: false, error: resolved.error };
  const { supabase, userId } = resolved.ctx;

  const { error } = await supabase
    .from("profiles")
    .update({ default_visibility: parsedVis.data })
    .eq("id", userId);

  if (error) return { ok: false, error: error.message };

  revalidatePath("/settings/privacy");
  revalidatePath("/", "layout");
  return { ok: true };
}

const notificationPrefsSchema = z.object({
  notifyPartnerJoined: z.boolean(),
  notifySharedGoals: z.boolean(),
  notifySharedActivities: z.boolean(),
  notifySharedFinance: z.boolean(),
  notifyWeeklyReview: z.boolean(),
});

export async function updateNotificationPreferencesAction(
  input: unknown,
): Promise<ActionResult> {
  const parsed = notificationPrefsSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid notification preferences." };
  }

  const resolved = await getActionContext();
  if (!resolved.ok) return { ok: false, error: resolved.error };
  const { supabase, userId } = resolved.ctx;

  const { error } = await supabase
    .from("profiles")
    .update({
      notify_partner_joined: parsed.data.notifyPartnerJoined,
      notify_shared_goals: parsed.data.notifySharedGoals,
      notify_shared_activities: parsed.data.notifySharedActivities,
      notify_shared_finance: parsed.data.notifySharedFinance,
      notify_weekly_review: parsed.data.notifyWeeklyReview,
    })
    .eq("id", userId);

  if (error) return { ok: false, error: error.message };

  revalidatePath("/settings/notifications");
  return { ok: true };
}
