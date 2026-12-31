"use server";

import { savingsGoalSchema } from "@/features/finance/schemas";
import { logWorkspaceActivityEvent } from "@/features/people/activity-log";
import { blankToNull } from "@/features/quick-actions/schemas/shared";
import {
  friendlyDbError,
  runCreate,
} from "@/features/quick-actions/server/context";
import type { ActionResult } from "@/features/quick-actions/types/quick-actions";

export async function createSavingsGoalAction(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  return runCreate(savingsGoalSchema, input, async (ctx, v) => {
    const resolvedVisibility =
      v.ownership === "shared" ? "shared" : v.visibility;

    const { data, error } = await ctx.supabase
      .from("savings_goals")
      .insert({
        workspace_id: ctx.workspaceId,
        created_by: ctx.userId,
        name: v.name,
        description: blankToNull(v.description),
        target_amount: Number(v.targetAmount),
        currency: v.currency,
        target_date: blankToNull(v.targetDate),
        ownership: v.ownership,
        participant_ids: v.ownership === "shared" ? v.participantIds : [],
        contribution_arrangement: v.contributionArrangement,
        project_id: blankToNull(v.projectId),
        visibility: resolvedVisibility,
      })
      .select("id")
      .single();

    if (error) return { ok: false, error: friendlyDbError(error.message) };

    if (resolvedVisibility === "shared") {
      await logWorkspaceActivityEvent({
        supabase: ctx.supabase,
        workspaceId: ctx.workspaceId,
        actorId: ctx.userId,
        eventType: "savings_goal_created",
        entityType: "savings_goal",
        entityId: data.id,
        summary: `Created shared savings goal "${v.name}" (${v.currency} ${Number(v.targetAmount).toLocaleString()}).`,
      });
    }

    return { ok: true, data: { id: data.id } };
  });
}
