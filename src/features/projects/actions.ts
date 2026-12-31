"use server";

import { logWorkspaceActivityEvent } from "@/features/people/activity-log";
import { projectSchema } from "@/features/projects/schemas";
import {
  blankToNull,
  cleanList,
} from "@/features/quick-actions/schemas/shared";
import {
  friendlyDbError,
  runCreate,
} from "@/features/quick-actions/server/context";
import type { ActionResult } from "@/features/quick-actions/types/quick-actions";

export async function createProjectAction(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  return runCreate(projectSchema, input, async (ctx, v) => {
    const resolvedVisibility =
      v.ownership === "shared" || v.participantIds.length > 0
        ? "shared"
        : v.visibility;

    const { data: project, error } = await ctx.supabase
      .from("projects")
      .insert({
        workspace_id: ctx.workspaceId,
        created_by: ctx.userId,
        kind: "project",
        name: v.name,
        description: blankToNull(v.description),
        notes: blankToNull(v.notes),
        category: v.category,
        start_date: blankToNull(v.startDate),
        target_date: blankToNull(v.targetDate),
        participant_ids: v.ownership === "shared" ? v.participantIds : [],
        status: v.status,
        visibility: resolvedVisibility,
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
      await ctx.supabase.from("project_goals").insert(
        v.linkedGoalIds.map((goal_id) => ({
          project_id: project.id,
          goal_id,
        })),
      );
    }

    if (v.linkedSavingsGoalIds.length > 0) {
      await ctx.supabase
        .from("savings_goals")
        .update({ project_id: project.id })
        .in("id", v.linkedSavingsGoalIds)
        .eq("workspace_id", ctx.workspaceId);
    }

    const milestones = cleanList(v.milestones);
    const tasks = cleanList(v.tasks);
    const projectItems = [
      ...milestones.map((title, idx) => ({
        project_id: project.id,
        workspace_id: ctx.workspaceId,
        created_by: ctx.userId,
        kind: "milestone" as const,
        title,
        responsible_mode:
          resolvedVisibility === "shared"
            ? ("shared" as const)
            : ("user" as const),
        responsible_user_id:
          resolvedVisibility === "shared" ? null : ctx.userId,
        position: idx,
      })),
      ...tasks.map((title, idx) => ({
        project_id: project.id,
        workspace_id: ctx.workspaceId,
        created_by: ctx.userId,
        kind: "task" as const,
        title,
        responsible_mode:
          resolvedVisibility === "shared"
            ? ("shared" as const)
            : ("user" as const),
        responsible_user_id:
          resolvedVisibility === "shared" ? null : ctx.userId,
        position: idx,
      })),
    ];

    if (projectItems.length > 0) {
      await ctx.supabase.from("project_items").insert(projectItems);
    }

    if (resolvedVisibility === "shared") {
      await logWorkspaceActivityEvent({
        supabase: ctx.supabase,
        workspaceId: ctx.workspaceId,
        actorId: ctx.userId,
        eventType: "shared_project_created",
        entityType: "project",
        entityId: project.id,
        summary: `Created shared project "${v.name}".`,
      });
    }

    return { ok: true, data: { id: project.id } };
  });
}
