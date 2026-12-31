"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getInitials } from "@/components/ui/avatar";
import { getSupabasePublicConfig, sanitizeNextPath } from "@/lib/env";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  acceptInvitationSchema,
  accountSetupSchema,
  createInvitationSchema,
  signInSchema,
  signUpSchema,
  updateProfileSchema,
} from "@/lib/validation/schemas";

export interface ActionResult<T = undefined> {
  ok: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
  redirectTo?: string;
  data?: T;
}

export interface VerifiedInvitationPreview {
  invitationId: string;
  inviteCode: string;
  invitedEmail: string;
  workspaceName: string;
  inviterName: string;
  personalNote: string | null;
  expiresAt: string;
}

export interface CreatedInvitationSummary {
  id: string;
  inviteCode: string;
  invitedEmail: string;
  inviteUrl: string;
  expiresAt: string;
  emailDispatched: boolean;
}

const INVITE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function generateInviteCode(): string {
  const bytes = randomBytes(8);
  let partA = "";
  let partB = "";
  for (let i = 0; i < 4; i += 1) {
    partA += INVITE_ALPHABET[bytes[i] % INVITE_ALPHABET.length];
    partB += INVITE_ALPHABET[bytes[i + 4] % INVITE_ALPHABET.length];
  }
  return `GROW-${partA}-${partB}`;
}

function mapZodIssues(
  issues: readonly { path: PropertyKey[]; message: string }[],
): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "");
    if (key && !fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  return fieldErrors;
}

function friendlyAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("invalid login credentials")) {
    return "That email or password didn't match our records. Please check and try again.";
  }
  if (lower.includes("email not confirmed")) {
    return "Please confirm your email address using the link sent to your inbox before signing in.";
  }
  if (lower.includes("user already registered")) {
    return "An account with this email already exists. Please sign in instead.";
  }
  if (lower.includes("rate limit") || lower.includes("over_email_send_rate_limit")) {
    return "Too many email requests in a short window. Please wait a minute before trying again.";
  }
  return message;
}

export async function signInAction(input: {
  email: string;
  password: string;
  next?: string | null;
  inviteCode?: string | null;
}): Promise<ActionResult> {
  const parsed = signInSchema.safeParse({
    email: input.email,
    password: input.password,
  });

  if (!parsed.success) {
    return {
      ok: false,
      fieldErrors: mapZodIssues(parsed.error.issues),
    };
  }

  const normalizedEmail = parsed.data.email.toLowerCase();
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email: normalizedEmail,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return {
      ok: false,
      error: friendlyAuthError(
        error?.message ?? "Unable to sign in right now.",
      ),
    };
  }

  const cleanInvite = input.inviteCode?.trim().toUpperCase();
  if (cleanInvite) {
    const { error: acceptError } = await supabase.rpc(
      "accept_workspace_invitation",
      {
        p_invite_code: cleanInvite,
      },
    );

    revalidatePath("/", "layout");

    if (acceptError) {
      return {
        ok: true,
        redirectTo: `/invite?code=${encodeURIComponent(cleanInvite)}&email=${encodeURIComponent(normalizedEmail)}`,
      };
    }

    return {
      ok: true,
      redirectTo: "/dashboard",
    };
  }

  const { data: membership } = await supabase
    .from("workspace_members")
    .select("workspace_id")
    .eq("user_id", data.user.id)
    .limit(1)
    .maybeSingle();

  revalidatePath("/", "layout");

  if (!membership) {
    return {
      ok: true,
      redirectTo: "/setup",
    };
  }

  return {
    ok: true,
    redirectTo: sanitizeNextPath(input.next, "/dashboard"),
  };
}

export async function signUpAction(input: {
  displayName: string;
  email: string;
  password: string;
  confirmPassword: string;
  timezone?: string;
  inviteCode?: string;
}): Promise<
  ActionResult<{
    requiresEmailConfirmation: boolean;
    email: string;
  }>
> {
  const parsed = signUpSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      fieldErrors: mapZodIssues(parsed.error.issues),
    };
  }

  const normalizedEmail = parsed.data.email.toLowerCase();
  const cleanInvite = parsed.data.inviteCode?.trim().toUpperCase() || undefined;
  const { appUrl } = getSupabasePublicConfig();

  // If signing up via an invitation code, validate the invitation before creating the auth user
  if (cleanInvite) {
    const previewResult = await verifyInvitationPreviewAction({
      inviteCode: cleanInvite,
      email: normalizedEmail,
    });
    if (!previewResult.ok) {
      return {
        ok: false,
        error: previewResult.error,
        fieldErrors: previewResult.fieldErrors,
      };
    }
  }

  const nextAfterConfirm = cleanInvite
    ? `/invite?code=${encodeURIComponent(cleanInvite)}&email=${encodeURIComponent(normalizedEmail)}`
    : "/setup";

  const emailRedirectTo = `${appUrl}/auth/callback?next=${encodeURIComponent(nextAfterConfirm)}`;
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase.auth.signUp({
    email: normalizedEmail,
    password: parsed.data.password,
    options: {
      emailRedirectTo,
      data: {
        display_name: parsed.data.displayName,
        timezone: parsed.data.timezone,
      },
    },
  });

  if (error) {
    return {
      ok: false,
      error: friendlyAuthError(error.message),
    };
  }

  // Supabase obfuscates existing confirmed emails by returning empty identities
  if (data.user?.identities && data.user.identities.length === 0) {
    return {
      ok: false,
      error:
        "An account with this email already exists. Please sign in instead.",
    };
  }

  // Active session immediately available (email confirmation disabled)
  if (data.session) {
    if (cleanInvite) {
      const { error: acceptError } = await supabase.rpc(
        "accept_workspace_invitation",
        {
          p_invite_code: cleanInvite,
          p_display_name: parsed.data.displayName,
          p_timezone: parsed.data.timezone,
        },
      );

      revalidatePath("/", "layout");

      if (acceptError) {
        return {
          ok: true,
          redirectTo: nextAfterConfirm,
          data: { requiresEmailConfirmation: false, email: normalizedEmail },
        };
      }

      return {
        ok: true,
        redirectTo: "/dashboard",
        data: { requiresEmailConfirmation: false, email: normalizedEmail },
      };
    }

    revalidatePath("/", "layout");
    return {
      ok: true,
      redirectTo: "/setup",
      data: { requiresEmailConfirmation: false, email: normalizedEmail },
    };
  }

  return {
    ok: true,
    data: {
      requiresEmailConfirmation: true,
      email: normalizedEmail,
    },
  };
}

export async function signOutAction(): Promise<never> {
  const supabase = await createServerSupabaseClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/sign-in");
}

export async function completeAccountSetupAction(input: {
  displayName: string;
  workspaceName: string;
  timezone: string;
}): Promise<ActionResult> {
  const parsed = accountSetupSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      fieldErrors: mapZodIssues(parsed.error.issues),
    };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      ok: false,
      error: "Your session expired. Please sign in to continue setup.",
      redirectTo: "/sign-in?next=/setup",
    };
  }

  const { error } = await supabase.rpc("complete_founder_onboarding", {
    p_workspace_name: parsed.data.workspaceName,
    p_display_name: parsed.data.displayName,
    p_timezone: parsed.data.timezone,
  });

  if (error) {
    return {
      ok: false,
      error: error.message,
    };
  }

  revalidatePath("/", "layout");
  return {
    ok: true,
    redirectTo: "/dashboard",
  };
}

export async function verifyInvitationPreviewAction(input: {
  inviteCode: string;
  email: string;
}): Promise<ActionResult<VerifiedInvitationPreview>> {
  const parsed = acceptInvitationSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      fieldErrors: mapZodIssues(parsed.error.issues),
    };
  }

  const cleanCode = parsed.data.inviteCode.trim().toUpperCase();
  const cleanEmail = parsed.data.email.trim().toLowerCase();

  let admin;
  try {
    admin = createAdminSupabaseClient();
  } catch {
    return {
      ok: false,
      error:
        "Server invitation verification is not configured. Check SUPABASE_SECRET_KEY.",
    };
  }

  const { data: invitation, error } = await admin
    .from("workspace_invitations")
    .select(
      "id, workspace_id, invited_by, invited_email, invite_code, personal_note, status, expires_at",
    )
    .eq("invite_code", cleanCode)
    .eq("invited_email", cleanEmail)
    .maybeSingle();

  if (error || !invitation) {
    return {
      ok: false,
      error:
        "We couldn't find an active invitation matching that code and email address.",
    };
  }

  if (invitation.status === "accepted") {
    return {
      ok: false,
      error:
        "This invitation has already been accepted. Try signing in to open your shared notebook.",
    };
  }

  if (invitation.status !== "pending") {
    return {
      ok: false,
      error:
        "This invitation was revoked by your partner. Ask them to share a new invitation code.",
    };
  }

  if (new Date(invitation.expires_at).getTime() <= Date.now()) {
    return {
      ok: false,
      error:
        "This invitation has expired. Ask your partner to generate a fresh invitation.",
    };
  }

  const [workspaceRes, inviterRes, memberCountRes] = await Promise.all([
    admin
      .from("workspaces")
      .select("id, name, max_members")
      .eq("id", invitation.workspace_id)
      .maybeSingle(),
    admin
      .from("profiles")
      .select("display_name, email")
      .eq("id", invitation.invited_by)
      .maybeSingle(),
    admin
      .from("workspace_members")
      .select("id", { count: "exact", head: true })
      .eq("workspace_id", invitation.workspace_id),
  ]);

  const workspace = workspaceRes.data;
  if (!workspace) {
    return {
      ok: false,
      error: "The workspace for this invitation no longer exists.",
    };
  }

  if ((memberCountRes.count ?? 0) >= workspace.max_members) {
    return {
      ok: false,
      error: "This shared notebook already has all partner spots filled.",
    };
  }

  const inviterName =
    inviterRes.data?.display_name ||
    inviterRes.data?.email?.split("@")[0] ||
    "Your partner";

  return {
    ok: true,
    data: {
      invitationId: invitation.id,
      inviteCode: invitation.invite_code,
      invitedEmail: invitation.invited_email,
      workspaceName: workspace.name,
      inviterName,
      personalNote: invitation.personal_note,
      expiresAt: invitation.expires_at,
    },
  };
}

export async function acceptInvitationAction(input: {
  inviteCode: string;
  displayName?: string;
  timezone?: string;
}): Promise<ActionResult> {
  const cleanCode = input.inviteCode.trim().toUpperCase();
  if (cleanCode.length < 6) {
    return {
      ok: false,
      error: "Please enter a valid invitation code.",
    };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      ok: false,
      error: "Please sign in or create your account to accept this invitation.",
      redirectTo: `/sign-in?invite=${encodeURIComponent(cleanCode)}`,
    };
  }

  const { error } = await supabase.rpc("accept_workspace_invitation", {
    p_invite_code: cleanCode,
    p_display_name: input.displayName?.trim() || undefined,
    p_timezone: input.timezone?.trim() || undefined,
  });

  if (error) {
    return {
      ok: false,
      error: error.message,
    };
  }

  revalidatePath("/", "layout");
  return {
    ok: true,
    redirectTo: "/dashboard",
  };
}

export async function createPartnerInvitationAction(input: {
  invitedEmail: string;
  personalNote?: string;
}): Promise<ActionResult<CreatedInvitationSummary>> {
  const parsed = createInvitationSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      fieldErrors: mapZodIssues(parsed.error.issues),
    };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email) {
    return {
      ok: false,
      error: "Please sign in to send a partner invitation.",
    };
  }

  const invitedEmail = parsed.data.invitedEmail.toLowerCase();
  if (invitedEmail === user.email.toLowerCase()) {
    return {
      ok: false,
      fieldErrors: {
        invitedEmail:
          "That is your own email address — enter your partner's email instead.",
      },
    };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("active_workspace_id, display_name")
    .eq("id", user.id)
    .maybeSingle();

  let workspaceId = profile?.active_workspace_id ?? null;
  if (!workspaceId) {
    const { data: membership } = await supabase
      .from("workspace_members")
      .select("workspace_id")
      .eq("user_id", user.id)
      .limit(1)
      .maybeSingle();
    workspaceId = membership?.workspace_id ?? null;
  }

  if (!workspaceId) {
    return {
      ok: false,
      error: "Complete your workspace setup before inviting your partner.",
      redirectTo: "/setup",
    };
  }

  const [workspaceRes, membersRes] = await Promise.all([
    supabase
      .from("workspaces")
      .select("id, name, max_members")
      .eq("id", workspaceId)
      .single(),
    supabase
      .from("workspace_members")
      .select("user_id")
      .eq("workspace_id", workspaceId),
  ]);

  if (!workspaceRes.data) {
    return {
      ok: false,
      error: "Could not load your active workspace.",
    };
  }

  const currentMembers = membersRes.data ?? [];
  if (currentMembers.length >= workspaceRes.data.max_members) {
    return {
      ok: false,
      error: `Your workspace (${workspaceRes.data.name}) already has all ${workspaceRes.data.max_members} partner seats filled.`,
    };
  }

  // Check if invited email is already a member
  const memberIds = currentMembers.map((m) => m.user_id);
  if (memberIds.length > 0) {
    const { data: existingMemberProfiles } = await supabase
      .from("profiles")
      .select("email")
      .in("id", memberIds);

    if (
      (existingMemberProfiles ?? []).some(
        (p) => p.email.toLowerCase() === invitedEmail,
      )
    ) {
      return {
        ok: false,
        fieldErrors: {
          invitedEmail: "This partner is already a member of your notebook.",
        },
      };
    }
  }

  // Revoke any older pending invitations for the same email in this workspace
  await supabase
    .from("workspace_invitations")
    .update({ status: "revoked" })
    .eq("workspace_id", workspaceId)
    .eq("invited_email", invitedEmail)
    .eq("status", "pending");

  const inviteCode = generateInviteCode();
  const expiresAt = new Date(
    Date.now() + 7 * 24 * 60 * 60 * 1000,
  ).toISOString();

  const { data: created, error: insertError } = await supabase
    .from("workspace_invitations")
    .insert({
      workspace_id: workspaceId,
      invited_by: user.id,
      invited_email: invitedEmail,
      invite_code: inviteCode,
      personal_note: parsed.data.personalNote || null,
      expires_at: expiresAt,
    })
    .select("id, invite_code, invited_email, expires_at")
    .single();

  if (insertError || !created) {
    return {
      ok: false,
      error:
        insertError?.message ?? "Could not create the partner invitation.",
    };
  }

  const { appUrl } = getSupabasePublicConfig();
  const invitePath = `/invite?code=${encodeURIComponent(created.invite_code)}&email=${encodeURIComponent(created.invited_email)}`;
  const inviteUrl = `${appUrl}${invitePath}`;

  // Best-effort email dispatch via Supabase Auth Admin (gracefully falls back to shareable link/code if already registered or rate-limited)
  let emailDispatched = false;
  try {
    const admin = createAdminSupabaseClient();
    const { error: emailErr } = await admin.auth.admin.inviteUserByEmail(
      invitedEmail,
      {
        redirectTo: `${appUrl}/auth/confirm?next=${encodeURIComponent(invitePath)}`,
        data: {
          invited_to_workspace: workspaceRes.data.name,
          invited_by_name: profile?.display_name || user.email,
        },
      },
    );
    emailDispatched = !emailErr;
  } catch {
    emailDispatched = false;
  }

  revalidatePath("/settings/account");
  revalidatePath("/", "layout");

  return {
    ok: true,
    data: {
      id: created.id,
      inviteCode: created.invite_code,
      invitedEmail: created.invited_email,
      inviteUrl,
      expiresAt: created.expires_at,
      emailDispatched,
    },
  };
}

export async function revokeInvitationAction(
  invitationId: string,
): Promise<ActionResult> {
  if (!invitationId) {
    return { ok: false, error: "Invalid invitation ID." };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Please sign in first." };
  }

  const { error } = await supabase
    .from("workspace_invitations")
    .update({ status: "revoked" })
    .eq("id", invitationId)
    .eq("status", "pending");

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/settings/account");
  return { ok: true };
}

export async function updateProfileSettingsAction(input: {
  displayName: string;
  timezone: string;
  workspaceName?: string;
}): Promise<ActionResult> {
  const parsed = updateProfileSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      fieldErrors: mapZodIssues(parsed.error.issues),
    };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Please sign in to update your profile." };
  }

  const initials = getInitials(parsed.data.displayName);
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .update({
      display_name: parsed.data.displayName,
      initials,
      timezone: parsed.data.timezone,
    })
    .eq("id", user.id)
    .select("active_workspace_id")
    .single();

  if (profileError) {
    return { ok: false, error: profileError.message };
  }

  if (parsed.data.workspaceName && profile?.active_workspace_id) {
    const { error: wsError } = await supabase
      .from("workspaces")
      .update({ name: parsed.data.workspaceName })
      .eq("id", profile.active_workspace_id);

    if (wsError) {
      return { ok: false, error: wsError.message };
    }
  }

  revalidatePath("/", "layout");
  revalidatePath("/settings/profile");
  revalidatePath("/settings/account");
  return { ok: true };
}
