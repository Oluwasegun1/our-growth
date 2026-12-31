"use server";

import { academicApplicationSchema } from "@/features/academics/schemas";
import {
  blankToNull,
  cleanList,
  numberOrNull,
} from "@/features/quick-actions/schemas/shared";
import {
  friendlyDbError,
  runCreate,
} from "@/features/quick-actions/server/context";
import type { ActionResult } from "@/features/quick-actions/types/quick-actions";

export async function createAcademicApplicationAction(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  return runCreate(academicApplicationSchema, input, async (ctx, v) => {
    const { data, error } = await ctx.supabase
      .from("academic_applications")
      .insert({
        workspace_id: ctx.workspaceId,
        created_by: ctx.userId,
        institution: v.institution,
        programme: v.programme,
        degree_type: v.degreeType,
        country: blankToNull(v.country),
        deadline: blankToNull(v.deadline),
        tuition_estimate: numberOrNull(v.tuitionEstimate),
        tuition_currency: v.tuitionCurrency,
        funding_opportunity: blankToNull(v.fundingOpportunity),
        status: v.status,
        documents_required: cleanList(v.documentsRequired),
        notes: blankToNull(v.notes),
        goal_id: blankToNull(v.goalId),
        visibility: v.visibility,
      })
      .select("id")
      .single();

    if (error) return { ok: false, error: friendlyDbError(error.message) };
    return { ok: true, data: { id: data.id } };
  });
}
