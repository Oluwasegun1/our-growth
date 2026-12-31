import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

export type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
export type WorkspaceRow = Database["public"]["Tables"]["workspaces"]["Row"];
export type InvitationRow =
  Database["public"]["Tables"]["workspace_invitations"]["Row"];

export interface WorkspaceMemberSummary {
  userId: string;
  role: "owner" | "partner";
  joinedAt: string;
  displayName: string;
  initials: string;
  email: string;
  avatarUrl: string | null;
}

export interface WorkspaceSessionContext {
  isAuthenticated: boolean;
  userId: string | null;
  email: string | null;
  profile: ProfileRow | null;
  workspace: WorkspaceRow | null;
  members: WorkspaceMemberSummary[];
  invitations: InvitationRow[];
  needsOnboarding: boolean;
  fetchedAtMs: number;
}

const EMPTY_CONTEXT: WorkspaceSessionContext = {
  isAuthenticated: false,
  userId: null,
  email: null,
  profile: null,
  workspace: null,
  members: [],
  invitations: [],
  needsOnboarding: false,
  fetchedAtMs: 0,
};

export async function getWorkspaceSessionContext(): Promise<WorkspaceSessionContext> {
  let supabase;
  try {
    supabase = await createServerSupabaseClient();
  } catch {
    return EMPTY_CONTEXT;
  }

  const { data: claimsData } = await supabase.auth.getClaims();
  const claims = claimsData?.claims;
  if (!claims?.sub) {
    return EMPTY_CONTEXT;
  }

  const userId = claims.sub;
  const userEmail =
    typeof claims.email === "string" ? claims.email.toLowerCase() : null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  // Resolve active workspace or fallback to earliest workspace membership
  let workspaceId = profile?.active_workspace_id ?? null;

  if (!workspaceId) {
    const { data: firstMembership } = await supabase
      .from("workspace_members")
      .select("workspace_id")
      .eq("user_id", userId)
      .order("joined_at", { ascending: true })
      .limit(1)
      .maybeSingle();

    workspaceId = firstMembership?.workspace_id ?? null;
  }

  if (!workspaceId) {
    return {
      isAuthenticated: true,
      userId,
      email: profile?.email ?? userEmail,
      profile: profile ?? null,
      workspace: null,
      members: [],
      invitations: [],
      needsOnboarding: true,
      fetchedAtMs: Date.now(),
    };
  }

  const [workspaceResult, membershipsResult, invitationsResult] =
    await Promise.all([
      supabase
        .from("workspaces")
        .select("*")
        .eq("id", workspaceId)
        .maybeSingle(),
      supabase
        .from("workspace_members")
        .select("user_id, role, joined_at")
        .eq("workspace_id", workspaceId)
        .order("joined_at", { ascending: true }),
      supabase
        .from("workspace_invitations")
        .select("*")
        .eq("workspace_id", workspaceId)
        .order("created_at", { ascending: false }),
    ]);

  const rawMembers = membershipsResult.data ?? [];
  const memberIds = rawMembers.map((m) => m.user_id);

  let memberProfilesMap = new Map<string, ProfileRow>();
  if (memberIds.length > 0) {
    const { data: coProfiles } = await supabase
      .from("profiles")
      .select("*")
      .in("id", memberIds);

    memberProfilesMap = new Map(
      (coProfiles ?? []).map((p) => [p.id, p]),
    );
  }

  const members: WorkspaceMemberSummary[] = rawMembers.map((m) => {
    const p = memberProfilesMap.get(m.user_id);
    return {
      userId: m.user_id,
      role: m.role === "owner" ? "owner" : "partner",
      joinedAt: m.joined_at,
      displayName: p?.display_name || p?.email?.split("@")[0] || "Partner",
      initials: p?.initials || "OG",
      email: p?.email || "",
      avatarUrl: p?.avatar_url ?? null,
    };
  });

  return {
    isAuthenticated: true,
    userId,
    email: profile?.email ?? userEmail,
    profile: profile ?? null,
    workspace: workspaceResult.data ?? null,
    members,
    invitations: invitationsResult.data ?? [],
    needsOnboarding: !workspaceResult.data,
    fetchedAtMs: Date.now(),
  };
}
