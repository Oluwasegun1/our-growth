import type { SupabaseClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import type { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";
import type { ActionResult } from "@/features/quick-actions/types/quick-actions";

export interface WorkspaceActionContext {
  supabase: SupabaseClient<Database>;
  userId: string;
  workspaceId: string;
}

export function mapIssues(
  issues: readonly { path: PropertyKey[]; message: string }[],
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "");
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}

export function friendlyDbError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("row-level security")) {
    return "You don't have permission to save this here. Check that your workspace setup is complete.";
  }
  if (lower.includes("linked goal")) {
    return "The linked goal isn't available to you. Choose a different goal or none.";
  }
  if (lower.includes("participants")) {
    return "One of the selected participants isn't in your workspace.";
  }
  return message;
}

export async function getActionContext(): Promise<
  | { ok: true; ctx: WorkspaceActionContext }
  | { ok: false; error: string }
> {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { ok: false, error: "Your session expired. Please sign in again." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("active_workspace_id")
    .eq("id", user.id)
    .maybeSingle();

  let workspaceId = profile?.active_workspace_id ?? null;
  if (!workspaceId) {
    const { data: membership } = await supabase
      .from("workspace_members")
      .select("workspace_id")
      .eq("user_id", user.id)
      .order("joined_at", { ascending: true })
      .limit(1)
      .maybeSingle();
    workspaceId = membership?.workspace_id ?? null;
  }
  if (!workspaceId) {
    return {
      ok: false,
      error: "Finish workspace setup before creating records.",
    };
  }
  return { ok: true, ctx: { supabase, userId: user.id, workspaceId } };
}

/**
 * Standard server-action pipeline: validate input again on the server,
 * resolve the authenticated workspace, run the handler, refresh cached pages.
 */
export async function runCreate<S extends z.ZodType, T = undefined>(
  schema: S,
  input: unknown,
  handler: (
    ctx: WorkspaceActionContext,
    values: z.output<S>,
  ) => Promise<ActionResult<T>>,
): Promise<ActionResult<T>> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, fieldErrors: mapIssues(parsed.error.issues) };
  }
  const resolved = await getActionContext();
  if (!resolved.ok) return { ok: false, error: resolved.error };

  const result = await handler(resolved.ctx, parsed.data);
  if (result.ok) revalidatePath("/", "layout");
  return result;
}
