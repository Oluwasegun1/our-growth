"use server";

import { projectSchema } from "@/features/projects/schemas";
import { blankToNull } from "@/features/quick-actions/schemas/shared";
import {
  friendlyDbError,
  runCreate,
} from "@/features/quick-actions/server/context";
import type { ActionResult } from "@/features/quick-actions/types/quick-actions";

export async function createProjectAction(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  return runCreate(projectSchema, input, async (ctx, v) => {
    const { data: project, error } = await ctx.supabase
      .from("projects")
      .insert({
        workspace_id: ctx.workspaceId,
        created_by: ctx.userId,
        kind: "project",
        name: v.name,
        description: blankToNull(v.description),
        category: v.category,
        start_date: blankToNull(v.startDate),
        target_date: blankToNull(v.targetDate),
        participant_ids: v.participantIds,
        status: v.status,
        visibility: v.participantIds.length > 0 ? "shared" : v.visibility,
      })
      .select("id")
      .single();

    if (error || !project) {
      return {
        ok: false,
        error: friendlyDbError(error?.message ?? "Could not create project."),
      };
    }

    if (v.linkedGoalIds.length > 0) {
      const { error: linkErr } = await ctx.supabase
        .from("project_goals")
        .insert(
          v.linkedGoalIds.map((goal_id) => ({
            project_id: project.id,
            goal_id,
          })),
        );
      if (linkErr) {
        return {
          ok: false,
          error: `Project saved, but linking goals failed: ${friendlyDbError(linkErr.message)}`,
        };
      }
    }

    return { ok: true, data: { id: project.id } };
  });
}
