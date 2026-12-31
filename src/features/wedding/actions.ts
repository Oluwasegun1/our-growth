"use server";

import { logWorkspaceActivityEvent } from "@/features/people/activity-log";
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
    const { data: activeMembers } = await ctx.supabase
      .from("workspace_members")
      .select("user_id")
      .eq("workspace_id", ctx.workspaceId)
      .eq("status", "active");

    const partnerIds = (activeMembers ?? [])
      .map((m) => m.user_id)
      .filter((id) => id !== ctx.userId);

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
        participant_ids: partnerIds,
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

    await logWorkspaceActivityEvent({
      supabase: ctx.supabase,
      workspaceId: ctx.workspaceId,
      actorId: ctx.userId,
      eventType: "shared_project_created",
      entityType: "project",
      entityId: data.id,
      summary: `Started shared wedding plan "${v.name}".`,
    });

    return { ok: true, data: { id: data.id } };
  });
}
