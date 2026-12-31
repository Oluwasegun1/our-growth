"use server";

import { activitySchema } from "@/features/activities/schemas";
import {
  blankToNull,
  toRecurrence,
} from "@/features/quick-actions/schemas/shared";
import {
  friendlyDbError,
  runCreate,
} from "@/features/quick-actions/server/context";
import type { ActionResult } from "@/features/quick-actions/types/quick-actions";

export async function createActivityAction(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  return runCreate(activitySchema, input, async (ctx, v) => {
    const { data, error } = await ctx.supabase
      .from("activities")
      .insert({
        workspace_id: ctx.workspaceId,
        created_by: ctx.userId,
        title: v.title,
        description: blankToNull(v.description),
        activity_type: v.activityType,
        activity_date: v.activityDate,
        start_time: v.startTime,
        end_time: blankToNull(v.endTime),
        location: blankToNull(v.location),
        participant_ids: v.participantIds,
        goal_id: blankToNull(v.goalId),
        recurrence: toRecurrence(v),
        reminder: v.reminder,
        visibility: v.participantIds.length > 0 ? "shared" : v.visibility,
      })
      .select("id")
      .single();

    if (error) return { ok: false, error: friendlyDbError(error.message) };
    return { ok: true, data: { id: data.id } };
  });
}
