"use server";

import { scriptureSchema } from "@/features/scripture/schemas";
import { blankToNull } from "@/features/quick-actions/schemas/shared";
import {
  friendlyDbError,
  runCreate,
} from "@/features/quick-actions/server/context";
import type { ActionResult } from "@/features/quick-actions/types/quick-actions";

export async function createScriptureReadingAction(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  return runCreate(scriptureSchema, input, async (ctx, v) => {
    const { data, error } = await ctx.supabase
      .from("scripture_readings")
      .insert({
        workspace_id: ctx.workspaceId,
        created_by: ctx.userId,
        title: v.title,
        bible_book: v.bibleBook,
        passage: v.passage,
        reading_date: v.readingDate,
        plan_name: blankToNull(v.planName),
        ownership: v.ownership,
        notes: blankToNull(v.notes),
        visibility: v.ownership === "shared" ? "shared" : v.visibility,
      })
      .select("id")
      .single();

    if (error) return { ok: false, error: friendlyDbError(error.message) };
    return { ok: true, data: { id: data.id } };
  });
}
