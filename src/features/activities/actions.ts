"use server";

import { activitySchema } from "@/features/activities/schemas";
import { logWorkspaceActivityEvent } from "@/features/people/activity-log";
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
    const resolvedVisibility =
      v.ownership === "shared" || v.participantIds.length > 0
        ? "shared"
        : v.visibility;

    const resolvedResponsibleMode =
      v.ownership === "shared" ? v.responsibleMode : "user";
    const resolvedResponsibleUserId =
      resolvedResponsibleMode === "user"
        ? blankToNull(v.responsibleUserId) ?? ctx.userId
        : null;

    const { data, error } = await ctx.supabase
      .from("activities")
      .insert({
        workspace_id: ctx.workspaceId,
        created_by: ctx.userId,
        title: v.title,
        description: blankToNull(v.description),
        notes: blankToNull(v.notes),
        activity_type: v.activityType,
        status: v.status,
        activity_date: v.activityDate,
        start_time: v.startTime,
        end_time: blankToNull(v.endTime),
        location: blankToNull(v.location),
        participant_ids: v.ownership === "shared" ? v.participantIds : [],
        responsible_mode: resolvedResponsibleMode,
        responsible_user_id: resolvedResponsibleUserId,
        goal_id: blankToNull(v.goalId),
        project_id: blankToNull(v.projectId),
        recurrence: toRecurrence(v, v.activityDate),
        reminder: v.reminder,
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
        eventType: "shared_activity_scheduled",
        entityType: "activity",
        entityId: data.id,
        summary: `Scheduled shared activity "${v.title}" for ${v.activityDate}.`,
      });
    }

    return { ok: true, data: { id: data.id } };
  });
}
