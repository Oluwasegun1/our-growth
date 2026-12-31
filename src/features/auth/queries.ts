import { io } from "next/cache";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

export type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
export type WorkspaceRow = Database["public"]["Tables"]["workspaces"]["Row"];
export type InvitationRow =
  Database["public"]["Tables"]["workspace_invitations"]["Row"];

export interface WorkspaceMemberSummary {
  userId: string;
  role: "owner" | "partner";
  status: "active" | "left";
  joinedAt: string;
  leftAt: string | null;
  displayName: string;
  initials: string;
  email: string;
  avatarUrl: string | null;
  isCurrentUser: boolean;
}

export interface WorkspaceActivityEventItem {
  id: number;
  eventType: string;
  entityType: string;
  entityId: string | null;
  summary: string;
  actorId: string;
  actorName: string;
  actorInitials: string;
  createdAt: string;
}

export interface PartnerCountsOnlySummary {
  goalsCount: number;
  completedCommitmentsCount: number;
}

export interface WorkspaceSessionContext {
  isAuthenticated: boolean;
  userId: string | null;
  email: string | null;
  profile: ProfileRow | null;
  workspace: WorkspaceRow | null;
  /** Active workspace members. */
  members: WorkspaceMemberSummary[];
  /** Active partner (the co-member other than current user), if joined. */
  partner: WorkspaceMemberSummary | null;
  invitations: InvitationRow[];
  activityEvents: WorkspaceActivityEventItem[];
  partnerCountsOnly: PartnerCountsOnlySummary;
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
  partner: null,
  invitations: [],
  activityEvents: [],
  partnerCountsOnly: { goalsCount: 0, completedCommitmentsCount: 0 },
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

  let workspaceId = profile?.active_workspace_id ?? null;

  if (workspaceId) {
    const { data: activeCheck } = await supabase
      .from("workspace_members")
      .select("workspace_id")
      .eq("workspace_id", workspaceId)
      .eq("user_id", userId)
      .eq("status", "active")
      .maybeSingle();
    if (!activeCheck) {
      workspaceId = null;
    }
  }

  if (!workspaceId) {
    const { data: firstMembership } = await supabase
      .from("workspace_members")
      .select("workspace_id")
      .eq("user_id", userId)
      .eq("status", "active")
      .order("joined_at", { ascending: true })
      .limit(1)
      .maybeSingle();

    workspaceId = firstMembership?.workspace_id ?? null;
  }

  if (!workspaceId) {
    await io();
    return {
      isAuthenticated: true,
      userId,
      email: profile?.email ?? userEmail,
      profile: profile ?? null,
      workspace: null,
      members: [],
      partner: null,
      invitations: [],
      activityEvents: [],
      partnerCountsOnly: { goalsCount: 0, completedCommitmentsCount: 0 },
      needsOnboarding: true,
      fetchedAtMs: Date.now(),
    };
  }

  const [workspaceResult, membershipsResult, invitationsResult, eventsResult] =
    await Promise.all([
      supabase
        .from("workspaces")
        .select("*")
        .eq("id", workspaceId)
        .eq("status", "active")
        .maybeSingle(),
      supabase
        .from("workspace_members")
        .select("user_id, role, status, joined_at, left_at")
        .eq("workspace_id", workspaceId)
        .eq("status", "active")
        .order("joined_at", { ascending: true }),
      supabase
        .from("workspace_invitations")
        .select("*")
        .eq("workspace_id", workspaceId)
        .order("created_at", { ascending: false }),
      supabase
        .from("workspace_activity_events")
        .select("*")
        .eq("workspace_id", workspaceId)
        .order("created_at", { ascending: false })
        .limit(20),
    ]);

  if (!workspaceResult.data) {
    await io();
    return {
      isAuthenticated: true,
      userId,
      email: profile?.email ?? userEmail,
      profile: profile ?? null,
      workspace: null,
      members: [],
      partner: null,
      invitations: [],
      activityEvents: [],
      partnerCountsOnly: { goalsCount: 0, completedCommitmentsCount: 0 },
      needsOnboarding: true,
      fetchedAtMs: Date.now(),
    };
  }

  const rawMembers = membershipsResult.data ?? [];
  const rawEvents = eventsResult.data ?? [];
  const profileIds = Array.from(
    new Set([
      ...rawMembers.map((m) => m.user_id),
      ...rawEvents.map((e) => e.actor_id),
    ]),
  );

  let memberProfilesMap = new Map<string, ProfileRow>();
  if (profileIds.length > 0) {
    const { data: coProfiles } = await supabase
      .from("profiles")
      .select("*")
      .in("id", profileIds);

    memberProfilesMap = new Map((coProfiles ?? []).map((p) => [p.id, p]));
  }

  const members: WorkspaceMemberSummary[] = rawMembers.map((m) => {
    const p = memberProfilesMap.get(m.user_id);
    return {
      userId: m.user_id,
      role: m.role === "owner" ? "owner" : "partner",
      status: m.status === "left" ? "left" : "active",
      joinedAt: m.joined_at,
      leftAt: m.left_at,
      displayName: p?.display_name || p?.email?.split("@")[0] || "Partner",
      initials: p?.initials || "OG",
      email: p?.email || "",
      avatarUrl: p?.avatar_url ?? null,
      isCurrentUser: m.user_id === userId,
    };
  });

  const partner = members.find((m) => !m.isCurrentUser) ?? null;

  const activityEvents: WorkspaceActivityEventItem[] = rawEvents.map((ev) => {
    const actor = memberProfilesMap.get(ev.actor_id);
    return {
      id: ev.id,
      eventType: ev.event_type,
      entityType: ev.entity_type,
      entityId: ev.entity_id,
      summary: ev.summary,
      actorId: ev.actor_id,
      actorName:
        ev.actor_id === userId
          ? "You"
          : actor?.display_name || actor?.email?.split("@")[0] || "Partner",
      actorInitials: actor?.initials || "OG",
      createdAt: ev.created_at,
    };
  });

  // Compute permitted aggregate-only counts for partner's `counts_only` records (never titles/content)
  let partnerCountsOnly: PartnerCountsOnlySummary = {
    goalsCount: 0,
    completedCommitmentsCount: 0,
  };
  if (partner) {
    try {
      const admin = createAdminSupabaseClient();
      const [goalsCountRes, commitmentsCountRes] = await Promise.all([
        admin
          .from("goals")
          .select("id", { count: "exact", head: true })
          .eq("workspace_id", workspaceId)
          .eq("created_by", partner.userId)
          .eq("visibility", "counts_only")
          .neq("status", "cancelled"),
        admin
          .from("commitments")
          .select("id", { count: "exact", head: true })
          .eq("workspace_id", workspaceId)
          .eq("created_by", partner.userId)
          .eq("visibility", "counts_only")
          .eq("status", "completed"),
      ]);
      partnerCountsOnly = {
        goalsCount: goalsCountRes.count ?? 0,
        completedCommitmentsCount: commitmentsCountRes.count ?? 0,
      };
    } catch {
      // Safe fallback to zeroes if secret key is unavailable
    }
  }

  await io();
  return {
    isAuthenticated: true,
    userId,
    email: profile?.email ?? userEmail,
    profile: profile ?? null,
    workspace: workspaceResult.data,
    members,
    partner,
    invitations: invitationsResult.data ?? [],
    activityEvents,
    partnerCountsOnly,
    needsOnboarding: false,
    fetchedAtMs: Date.now(),
  };
}
