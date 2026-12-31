"use server";

import { getActionContext } from "@/features/quick-actions/server/context";
import type {
  ActionResult,
  SelectOption,
} from "@/features/quick-actions/types/quick-actions";

export interface MemberOption {
  id: string;
  name: string;
  isSelf: boolean;
}

export async function listGoalOptionsAction(): Promise<
  ActionResult<SelectOption[]>
> {
  const resolved = await getActionContext();
  if (!resolved.ok) return { ok: false, error: resolved.error };
  const { supabase, workspaceId } = resolved.ctx;

  const { data, error } = await supabase
    .from("goals")
    .select("id, title")
    .eq("workspace_id", workspaceId)
    .not("status", "in", "(completed,cancelled)")
    .order("created_at", { ascending: false });

  if (error) return { ok: false, error: error.message };
  return {
    ok: true,
    data: (data ?? []).map((g) => ({ value: g.id, label: g.title })),
  };
}

export async function listProjectOptionsAction(): Promise<
  ActionResult<SelectOption[]>
> {
  const resolved = await getActionContext();
  if (!resolved.ok) return { ok: false, error: resolved.error };
  const { supabase, workspaceId } = resolved.ctx;

  const { data, error } = await supabase
    .from("projects")
    .select("id, name")
    .eq("workspace_id", workspaceId)
    .not("status", "in", "(completed,cancelled)")
    .order("created_at", { ascending: false });

  if (error) return { ok: false, error: error.message };
  return {
    ok: true,
    data: (data ?? []).map((p) => ({ value: p.id, label: p.name })),
  };
}

export async function listMemberOptionsAction(): Promise<
  ActionResult<MemberOption[]>
> {
  const resolved = await getActionContext();
  if (!resolved.ok) return { ok: false, error: resolved.error };
  const { supabase, workspaceId, userId } = resolved.ctx;

  const { data: members, error } = await supabase
    .from("workspace_members")
    .select("user_id")
    .eq("workspace_id", workspaceId);
  if (error) return { ok: false, error: error.message };

  const ids = (members ?? []).map((m) => m.user_id);
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, display_name, email")
    .in("id", ids);

  return {
    ok: true,
    data: ids.map((id) => {
      const p = (profiles ?? []).find((row) => row.id === id);
      return {
        id,
        name: p?.display_name || p?.email?.split("@")[0] || "Partner",
        isSelf: id === userId,
      };
    }),
  };
}
