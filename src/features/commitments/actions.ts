"use server";

import { commitmentSchema } from "@/features/commitments/schemas";
import {
  blankToNull,
  numberOrNull,
  toRecurrence,
} from "@/features/quick-actions/schemas/shared";
import {
  friendlyDbError,
  runCreate,
} from "@/features/quick-actions/server/context";
import type { ActionResult } from "@/features/quick-actions/types/quick-actions";

export async function createCommitmentAction(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  return runCreate(commitmentSchema, input, async (ctx, v) => {
    const { data, error } = await ctx.supabase
      .from("commitments")
      .insert({
        workspace_id: ctx.workspaceId,
        created_by: ctx.userId,
        title: v.title,
        description: blankToNull(v.description),
        category: v.category,
        goal_id: blankToNull(v.goalId),
        scheduled_date: v.scheduledDate,
        scheduled_time: blankToNull(v.scheduledTime),
        duration_minutes: numberOrNull(v.durationMinutes),
        recurrence: toRecurrence(v),
        reminder: v.reminder,
        visibility: v.visibility,
      })
      .select("id")
      .single();

    if (error) return { ok: false, error: friendlyDbError(error.message) };
    return { ok: true, data: { id: data.id } };
  });
}
