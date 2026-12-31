"use server";

import { prayerSchema } from "@/features/prayer/schemas";
import { blankToNull } from "@/features/quick-actions/schemas/shared";
import {
  friendlyDbError,
  runCreate,
} from "@/features/quick-actions/server/context";
import type { ActionResult } from "@/features/quick-actions/types/quick-actions";

export async function createPrayerSessionAction(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  return runCreate(prayerSchema, input, async (ctx, v) => {
    const { data, error } = await ctx.supabase
      .from("prayer_sessions")
      .insert({
        workspace_id: ctx.workspaceId,
        created_by: ctx.userId,
        title: v.title,
        session_date: v.sessionDate,
        start_time: v.startTime,
        duration_minutes: Number(v.durationMinutes),
        participant_ids: v.participantIds,
        focus: blankToNull(v.focus),
        visibility: v.participantIds.length > 0 ? "shared" : v.visibility,
      })
      .select("id")
      .single();

    if (error) return { ok: false, error: friendlyDbError(error.message) };
    return { ok: true, data: { id: data.id } };
  });
}
