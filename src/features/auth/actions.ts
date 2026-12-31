"use server";

import { createHash, randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getInitials } from "@/components/ui/avatar";
import {
  sendWorkspaceInvitationEmail,
  type EmailDeliveryStatus,
} from "@/lib/email/invitation-email";
import { sanitizeNextPath } from "@/lib/env";
import { getRequestAppUrl } from "@/lib/request-url";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  accountSetupSchema,
  createInvitationSchema,
  signInSchema,
  signUpSchema,
  updateProfileSchema,
} from "@/lib/validation/schemas";
import { logWorkspaceActivityEvent } from "@/features/people/activity-log";

export interface ActionResult<T = undefined> {
  ok: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
  redirectTo?: string;
  data?: T;
}

export interface VerifiedInvitationPreview {
  invitationId: string;
  /** Raw token preserved in client memory so acceptance can submit it once. */
  inviteCode: string;
  codeHint: string;
  invitedEmail: string;
  workspaceName: string;
  inviterName: string;
  personalNote: string | null;
  expiresAt: string;
}

export interface CreatedInvitationSummary {
  id: string;
  /** Returned only at generation/resend time; never stored in plaintext in Postgres. */
  inviteCode: string;
  codeHint: string;
  invitedEmail: string;
  inviteUrl: string;
  expiresAt: string;
  emailDelivery: EmailDeliveryStatus;
}

const INVITE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function generateInviteToken(): { rawToken: string; codeHint: string; tokenHash: string } {
  const bytes = randomBytes(12);
  let partA = "";
  let partB = "";
  let partC = "";
  for (let i = 0; i < 4; i += 1) {
    partA += INVITE_ALPHABET[bytes[i] % INVITE_ALPHABET.length];
    partB += INVITE_ALPHABET[bytes[i + 4] % INVITE_ALPHABET.length];
    partC += INVITE_ALPHABET[bytes[i + 8] % INVITE_ALPHABET.length];
  }
  const rawToken = `GROW-${partA}-${partB}-${partC}`;
  const codeHint = `GROW-••••-${partC}`;
  const tokenHash = hashInviteToken(rawToken);
  return { rawToken, codeHint, tokenHash };
}

export async function hashInviteTokenServer(rawToken: string): Promise<string> {
  return hashInviteToken(rawToken);
}

function hashInviteToken(rawToken: string): string {
  return createHash("sha256")
    .update(rawToken.trim().toUpperCase(), "utf8")
    .digest("hex");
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
  if (
    lower.includes("rate limit") ||
    lower.includes("over_email_send_rate_limit")
  ) {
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
        p_invite_token: cleanInvite,
      },
    );

    revalidatePath("/", "layout");

    if (acceptError) {
      return {
        ok: true,
        redirectTo: `/invite?token=${encodeURIComponent(cleanInvite)}&email=${encodeURIComponent(normalizedEmail)}`,
      };
    }

    return {
      ok: true,
      redirectTo: "/people",
    };
  }

  const { data: membership } = await supabase
    .from("workspace_members")
    .select("workspace_id")
    .eq("user_id", data.user.id)
    .eq("status", "active")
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
  const appUrl = await getRequestAppUrl();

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
    ? `/invite?token=${encodeURIComponent(cleanInvite)}&email=${encodeURIComponent(normalizedEmail)}`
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

  if (data.user?.identities && data.user.identities.length === 0) {
    return {
      ok: false,
      error:
        "An account with this email already exists. Please sign in to accept your invitation.",
    };
  }

  if (data.session) {
    if (cleanInvite) {
      const { error: acceptError } = await supabase.rpc(
        "accept_workspace_invitation",
        {
          p_invite_token: cleanInvite,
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
        redirectTo: "/people",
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
  email?: string;
}): Promise<ActionResult<VerifiedInvitationPreview>> {
  const cleanToken = input.inviteCode?.trim().toUpperCase() ?? "";
  if (cleanToken.length < 6) {
    return {
      ok: false,
      fieldErrors: {
        inviteCode: "Please enter the invitation token or code shared with you.",
      },
    };
  }

  const cleanEmail = input.email?.trim().toLowerCase() || undefined;
  const tokenHash = hashInviteToken(cleanToken);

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
      "id, workspace_id, invited_by, invited_email, code_hint, personal_note, status, expires_at",
    )
    .eq("token_hash", tokenHash)
    .maybeSingle();

  if (error || !invitation) {
    return {
      ok: false,
      error:
        "We couldn't find an invitation matching that link or code. Check with your partner for the latest link.",
    };
  }

  if (cleanEmail && invitation.invited_email !== cleanEmail) {
    return {
      ok: false,
      fieldErrors: {
        email:
          "This invitation was sent to a different email address. Enter the exact invited email.",
      },
    };
  }

  if (invitation.status === "accepted") {
    return {
      ok: false,
      error:
        "This invitation has already been accepted. Sign in to open your shared notebook.",
    };
  }

  if (invitation.status === "revoked") {
    return {
      ok: false,
      error:
        "This invitation was revoked by your partner. Ask them to send a new invitation.",
    };
  }

  if (
    invitation.status !== "pending" ||
    new Date(invitation.expires_at).getTime() <= Date.now()
  ) {
    return {
      ok: false,
      error:
        "This invitation has expired. Ask your partner to resend it from their People settings.",
    };
  }

  const [workspaceRes, inviterRes, memberCountRes] = await Promise.all([
    admin
      .from("workspaces")
      .select("id, name, max_members, status")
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
      .eq("workspace_id", invitation.workspace_id)
      .eq("status", "active"),
  ]);

  const workspace = workspaceRes.data;
  if (!workspace || workspace.status !== "active") {
    return {
      ok: false,
      error: "This shared workspace is no longer active.",
    };
  }

  if ((memberCountRes.count ?? 0) >= workspace.max_members) {
    return {
      ok: false,
      error: "This shared workspace already has all partner seats filled.",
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
      inviteCode: cleanToken,
      codeHint: invitation.code_hint,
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
  const cleanToken = input.inviteCode.trim().toUpperCase();
  if (cleanToken.length < 6) {
    return {
      ok: false,
      error: "Please provide a valid invitation token.",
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
      redirectTo: `/sign-in?invite=${encodeURIComponent(cleanToken)}`,
    };
  }

  const { error } = await supabase.rpc("accept_workspace_invitation", {
    p_invite_token: cleanToken,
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
    redirectTo: "/people",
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
      .eq("status", "active")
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

  const [workspaceRes, membersRes, pendingInvitesRes] = await Promise.all([
    supabase
      .from("workspaces")
      .select("id, name, max_members, status")
      .eq("id", workspaceId)
      .single(),
    supabase
      .from("workspace_members")
      .select("user_id")
      .eq("workspace_id", workspaceId)
      .eq("status", "active"),
    supabase
      .from("workspace_invitations")
      .select("id, invited_email, expires_at")
      .eq("workspace_id", workspaceId)
      .eq("status", "pending"),
  ]);

  if (!workspaceRes.data || workspaceRes.data.status !== "active") {
    return {
      ok: false,
      error: "Your workspace is closed or unavailable.",
    };
  }

  const currentMembers = membersRes.data ?? [];
  const remainingSeats = workspaceRes.data.max_members - currentMembers.length;
  if (remainingSeats <= 0) {
    return {
      ok: false,
      error: `Your workspace (${workspaceRes.data.name}) already has all ${workspaceRes.data.max_members} partner seats filled.`,
    };
  }

  // Prevent inviting an existing active member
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
          invitedEmail:
            "This person is already an active member of your shared workspace.",
        },
      };
    }
  }

  // Expire stale pending rows and prevent duplicate active invitations
  const nowMs = Date.now();
  const activePending: { id: string; invited_email: string }[] = [];
  for (const inv of pendingInvitesRes.data ?? []) {
    if (new Date(inv.expires_at).getTime() <= nowMs) {
      await supabase
        .from("workspace_invitations")
        .update({ status: "expired" })
        .eq("id", inv.id);
    } else {
      activePending.push(inv);
    }
  }

  const duplicateForSameEmail = activePending.find(
    (inv) => inv.invited_email === invitedEmail,
  );
  if (duplicateForSameEmail) {
    return {
      ok: false,
      fieldErrors: {
        invitedEmail:
          "An active invitation is already pending for this email. Use Resend below to generate a fresh link.",
      },
    };
  }

  if (activePending.length >= remainingSeats) {
    return {
      ok: false,
      error:
        "You already have an active invitation pending for your open partner seat. Revoke it first before inviting a different email.",
    };
  }

  const { rawToken, codeHint, tokenHash } = generateInviteToken();
  const expiresAt = new Date(
    Date.now() + 7 * 24 * 60 * 60 * 1000,
  ).toISOString();

  const { data: created, error: insertError } = await supabase
    .from("workspace_invitations")
    .insert({
      workspace_id: workspaceId,
      invited_by: user.id,
      invited_email: invitedEmail,
      token_hash: tokenHash,
      code_hint: codeHint,
      personal_note: parsed.data.personalNote || null,
      expires_at: expiresAt,
    })
    .select("id, invited_email, code_hint, expires_at")
    .single();

  if (insertError || !created) {
    return {
      ok: false,
      error:
        insertError?.message ?? "Could not create the partner invitation.",
    };
  }

  const appUrl = await getRequestAppUrl();
  const inviteUrl = `${appUrl}/invite?token=${encodeURIComponent(rawToken)}&email=${encodeURIComponent(created.invited_email)}`;
  const inviterName = profile?.display_name || user.email.split("@")[0];

  const emailDelivery = await sendWorkspaceInvitationEmail({
    toEmail: created.invited_email,
    inviterName,
    workspaceName: workspaceRes.data.name,
    inviteUrl,
    expiresAtIso: created.expires_at,
    personalNote: parsed.data.personalNote || null,
  });

  await logWorkspaceActivityEvent({
    supabase,
    workspaceId,
    actorId: user.id,
    eventType: "invitation_sent",
    entityType: "invitation",
    entityId: created.id,
    summary: `Sent a workspace invitation to ${created.invited_email}.`,
  });

  revalidatePath("/people");
  revalidatePath("/settings/account");
  revalidatePath("/", "layout");

  return {
    ok: true,
    data: {
      id: created.id,
      inviteCode: rawToken,
      codeHint: created.code_hint,
      invitedEmail: created.invited_email,
      inviteUrl,
      expiresAt: created.expires_at,
      emailDelivery,
    },
  };
}

export async function resendInvitationAction(
  invitationId: string,
): Promise<ActionResult<CreatedInvitationSummary>> {
  if (!invitationId) {
    return { ok: false, error: "Invalid invitation ID." };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email) {
    return { ok: false, error: "Please sign in first." };
  }

  const { data: existing, error: fetchErr } = await supabase
    .from("workspace_invitations")
    .select("*")
    .eq("id", invitationId)
    .maybeSingle();

  if (fetchErr || !existing) {
    return { ok: false, error: "Invitation not found." };
  }

  if (existing.status === "accepted") {
    return { ok: false, error: "This invitation has already been accepted." };
  }

  const [workspaceRes, profileRes] = await Promise.all([
    supabase
      .from("workspaces")
      .select("id, name, max_members, status")
      .eq("id", existing.workspace_id)
      .single(),
    supabase
      .from("profiles")
      .select("display_name")
      .eq("id", user.id)
      .maybeSingle(),
  ]);

  if (!workspaceRes.data || workspaceRes.data.status !== "active") {
    return { ok: false, error: "Workspace is no longer active." };
  }

  const { rawToken, codeHint, tokenHash } = generateInviteToken();
  const expiresAt = new Date(
    Date.now() + 7 * 24 * 60 * 60 * 1000,
  ).toISOString();

  const { data: updated, error: updateErr } = await supabase
    .from("workspace_invitations")
    .update({
      token_hash: tokenHash,
      code_hint: codeHint,
      status: "pending",
      expires_at: expiresAt,
      resent_count: existing.resent_count + 1,
      last_sent_at: new Date().toISOString(),
    })
    .eq("id", invitationId)
    .select("id, invited_email, code_hint, expires_at")
    .single();

  if (updateErr || !updated) {
    return {
      ok: false,
      error: updateErr?.message ?? "Could not resend invitation.",
    };
  }

  const appUrl = await getRequestAppUrl();
  const inviteUrl = `${appUrl}/invite?token=${encodeURIComponent(rawToken)}&email=${encodeURIComponent(updated.invited_email)}`;
  const inviterName = profileRes.data?.display_name || user.email.split("@")[0];

  const emailDelivery = await sendWorkspaceInvitationEmail({
    toEmail: updated.invited_email,
    inviterName,
    workspaceName: workspaceRes.data.name,
    inviteUrl,
    expiresAtIso: updated.expires_at,
    personalNote: existing.personal_note,
  });

  await logWorkspaceActivityEvent({
    supabase,
    workspaceId: existing.workspace_id,
    actorId: user.id,
    eventType: "invitation_sent",
    entityType: "invitation",
    entityId: updated.id,
    summary: `Resent workspace invitation to ${updated.invited_email}.`,
  });

  revalidatePath("/people");
  revalidatePath("/settings/account");

  return {
    ok: true,
    data: {
      id: updated.id,
      inviteCode: rawToken,
      codeHint: updated.code_hint,
      invitedEmail: updated.invited_email,
      inviteUrl,
      expiresAt: updated.expires_at,
      emailDelivery,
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

  const { data: revoked, error } = await supabase
    .from("workspace_invitations")
    .update({ status: "revoked" })
    .eq("id", invitationId)
    .in("status", ["pending"])
    .select("id, workspace_id, invited_email")
    .maybeSingle();

  if (error) {
    return { ok: false, error: error.message };
  }

  if (revoked) {
    await logWorkspaceActivityEvent({
      supabase,
      workspaceId: revoked.workspace_id,
      actorId: user.id,
      eventType: "invitation_revoked",
      entityType: "invitation",
      entityId: revoked.id,
      summary: `Revoked invitation for ${revoked.invited_email}.`,
    });
  }

  revalidatePath("/people");
  revalidatePath("/settings/account");
  return { ok: true };
}

export async function leaveWorkspaceAction(): Promise<ActionResult> {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Please sign in first." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("active_workspace_id, display_name")
    .eq("id", user.id)
    .maybeSingle();

  const workspaceId = profile?.active_workspace_id;
  if (!workspaceId) {
    return { ok: false, error: "No active workspace found." };
  }

  const { data: membership } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", workspaceId)
    .eq("user_id", user.id)
    .eq("status", "active")
    .maybeSingle();

  if (!membership) {
    return { ok: false, error: "You are not an active member of this workspace." };
  }

  const { count: activeCount } = await supabase
    .from("workspace_members")
    .select("id", { count: "exact", head: true })
    .eq("workspace_id", workspaceId)
    .eq("status", "active");

  if (membership.role === "owner" && (activeCount ?? 0) > 1) {
    return {
      ok: false,
      error:
        "As the workspace creator, you cannot leave while your partner is still active. Close the workspace instead if you both want to retire it.",
    };
  }

  await logWorkspaceActivityEvent({
    supabase,
    workspaceId,
    actorId: user.id,
    eventType: "member_left",
    entityType: "workspace",
    entityId: workspaceId,
    summary: `${profile?.display_name || "A member"} left the workspace.`,
  });

  const { error: leaveErr } = await supabase
    .from("workspace_members")
    .update({ status: "left", left_at: new Date().toISOString() })
    .eq("workspace_id", workspaceId)
    .eq("user_id", user.id);

  if (leaveErr) {
    return { ok: false, error: leaveErr.message };
  }

  await supabase
    .from("profiles")
    .update({ active_workspace_id: null })
    .eq("id", user.id);

  revalidatePath("/", "layout");
  return { ok: true, redirectTo: "/setup" };
}

export async function closeWorkspaceAction(): Promise<ActionResult> {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Please sign in first." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("active_workspace_id")
    .eq("id", user.id)
    .maybeSingle();

  const workspaceId = profile?.active_workspace_id;
  if (!workspaceId) {
    return { ok: false, error: "No active workspace found." };
  }

  const { data: membership } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", workspaceId)
    .eq("user_id", user.id)
    .eq("status", "active")
    .maybeSingle();

  if (membership?.role !== "owner") {
    return {
      ok: false,
      error: "Only the workspace creator can close the workspace.",
    };
  }

  await supabase
    .from("workspace_invitations")
    .update({ status: "revoked" })
    .eq("workspace_id", workspaceId)
    .eq("status", "pending");

  const { error } = await supabase
    .from("workspaces")
    .update({
      status: "closed",
      closed_at: new Date().toISOString(),
    })
    .eq("id", workspaceId);

  if (error) {
    return { ok: false, error: error.message };
  }

  await supabase
    .from("profiles")
    .update({ active_workspace_id: null })
    .eq("id", user.id);

  revalidatePath("/", "layout");
  return { ok: true, redirectTo: "/setup" };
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
  revalidatePath("/people");
  revalidatePath("/settings/profile");
  revalidatePath("/settings/account");
  return { ok: true };
}
