"use server";

import { goalSchema } from "@/features/goals/schemas";
import {
  blankToNull,
  cleanList,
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
    const { data: goal, error } = await ctx.supabase
      .from("goals")
      .insert({
        workspace_id: ctx.workspaceId,
        created_by: ctx.userId,
        ownership: v.ownership,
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
        visibility: v.ownership === "shared" ? "shared" : v.visibility,
      })
      .select("id")
      .single();

    if (error || !goal) {
      return {
        ok: false,
        error: friendlyDbError(error?.message ?? "Could not create goal."),
      };
    }

    const milestones = cleanList(v.milestones);
    if (milestones.length > 0) {
      const { error: mErr } = await ctx.supabase
        .from("goal_milestones")
        .insert(
          milestones.map((title, position) => ({
            goal_id: goal.id,
            title,
            position,
          })),
        );
      if (mErr) {
        return {
          ok: false,
          error: `Goal saved, but milestones failed: ${friendlyDbError(mErr.message)}`,
        };
      }
    }

    return { ok: true, data: { id: goal.id } };
  });
}
