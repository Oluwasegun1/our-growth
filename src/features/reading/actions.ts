"use server";

import { readingNoteSchema } from "@/features/reading/schemas";
import {
  blankToNull,
  cleanList,
} from "@/features/quick-actions/schemas/shared";
import {
  friendlyDbError,
  runCreate,
} from "@/features/quick-actions/server/context";
import type { ActionResult } from "@/features/quick-actions/types/quick-actions";

export async function createReadingNoteAction(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  return runCreate(readingNoteSchema, input, async (ctx, v) => {
    const { data, error } = await ctx.supabase
      .from("reading_notes")
      .insert({
        workspace_id: ctx.workspaceId,
        created_by: ctx.userId,
        kind: v.kind,
        book_title: blankToNull(v.bookTitle),
        author: blankToNull(v.author),
        chapter_ref: blankToNull(v.chapterRef),
        title: blankToNull(v.title),
        content: blankToNull(v.content),
        why_it_matters: blankToNull(v.whyItMatters),
        questions: cleanList(v.questions),
        discussion_date: blankToNull(v.discussionDate),
        participant_ids: v.participantIds,
        note_date: v.noteDate,
        visibility: v.participantIds.length > 0 ? "shared" : v.visibility,
      })
      .select("id")
      .single();

    if (error) return { ok: false, error: friendlyDbError(error.message) };
    return { ok: true, data: { id: data.id } };
  });
}
