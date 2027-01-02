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
    const resolvedVisibility =
      v.ownership === "shared" ? "shared" : v.visibility;
    const resolvedResponsibleMode =
      v.ownership === "shared" ? v.responsibleMode : "user";
    const resolvedResponsibleUserId =
      resolvedResponsibleMode === "user"
        ? blankToNull(v.responsibleUserId) ?? ctx.userId
        : null;

    const { data, error } = await ctx.supabase
      .from("commitments")
      .insert({
        workspace_id: ctx.workspaceId,
        created_by: ctx.userId,
        participant_ids: v.ownership === "shared" ? v.participantIds : [],
        responsible_mode: resolvedResponsibleMode,
        responsible_user_id: resolvedResponsibleUserId,
        title: v.title,
        description: blankToNull(v.description),
        category: v.category,
        goal_id: blankToNull(v.goalId),
        project_id: blankToNull(v.projectId),
        scheduled_date: v.scheduledDate,
        scheduled_time: blankToNull(v.scheduledTime),
        duration_minutes: numberOrNull(v.durationMinutes),
        recurrence: toRecurrence(v, v.scheduledDate),
        reminder: v.reminder,
        visibility: resolvedVisibility,
      })
      .select("id")
      .single();

    if (error) return { ok: false, error: friendlyDbError(error.message) };
    return { ok: true, data: { id: data.id } };
  });
}
