"use server";

import { reflectionSchema } from "@/features/reflections/schemas";
import { blankToNull } from "@/features/quick-actions/schemas/shared";
import {
  friendlyDbError,
  runCreate,
} from "@/features/quick-actions/server/context";
import type { ActionResult } from "@/features/quick-actions/types/quick-actions";

export async function createReflectionAction(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  return runCreate(reflectionSchema, input, async (ctx, v) => {
    const { data, error } = await ctx.supabase
      .from("reflections")
      .insert({
        workspace_id: ctx.workspaceId,
        created_by: ctx.userId,
        title: blankToNull(v.title),
        content: v.content,
        category: v.category,
        reflection_date: v.reflectionDate,
        goal_id: blankToNull(v.goalId),
        visibility: "shared",
      })
      .select("id")
      .single();

    if (error) return { ok: false, error: friendlyDbError(error.message) };
    return { ok: true, data: { id: data.id } };
  });
}
