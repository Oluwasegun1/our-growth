"use server";

import { weddingSchema } from "@/features/wedding/schemas";
import {
  blankToNull,
  numberOrNull,
} from "@/features/quick-actions/schemas/shared";
import {
  friendlyDbError,
  runCreate,
} from "@/features/quick-actions/server/context";
import type { ActionResult } from "@/features/quick-actions/types/quick-actions";

export async function createWeddingPlanAction(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  return runCreate(weddingSchema, input, async (ctx, v) => {
    const { data, error } = await ctx.supabase
      .from("projects")
      .insert({
        workspace_id: ctx.workspaceId,
        created_by: ctx.userId,
        kind: "wedding",
        name: v.name,
        description: blankToNull(v.description),
        category: "celebration",
        target_date: blankToNull(v.weddingDate),
        status: "planning",
        visibility: "shared",
        details: {
          wedding_type: v.weddingType,
          estimated_budget: numberOrNull(v.estimatedBudget),
          currency: v.currency,
          location: blankToNull(v.location),
          expected_guests: numberOrNull(v.expectedGuests),
        },
      })
      .select("id")
      .single();

    if (error) return { ok: false, error: friendlyDbError(error.message) };
    return { ok: true, data: { id: data.id } };
  });
}
