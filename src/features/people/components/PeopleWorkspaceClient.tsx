"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  Clock,
  Copy,
  History,
  Link2,
  LogOut,
  RefreshCw,
  Settings,
  ShieldAlert,
  UserPlus,
  Users,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  closeWorkspaceAction,
  leaveWorkspaceAction,
  resendInvitationAction,
  revokeInvitationAction,
  updateProfileSettingsAction,
  type CreatedInvitationSummary,
} from "@/features/auth/actions";
import type {
  InvitationRow,
  PartnerCountsOnlySummary,
  WorkspaceActivityEventItem,
  WorkspaceMemberSummary,
} from "@/features/auth/queries";
import { InvitePartnerModal } from "@/features/people/components/InvitePartnerModal";
import { AppButton } from "@/components/ui/app-button";
import { Avatar } from "@/components/ui/avatar";
import { AvatarGroup } from "@/components/ui/avatar-group";
import { Badge } from "@/components/ui/badge";
import { InputField } from "@/components/forms/input-field";
import { ConfirmationDialog } from "@/components/feedback/confirmation-dialog";
import { InlineMessage } from "@/components/feedback/inline-message";
import { EmptyState } from "@/components/shared/empty-state";
import { SectionHeader } from "@/components/shared/section-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export interface PeopleWorkspaceClientProps {
  currentUserId: string;
  currentDisplayName: string;
  currentTimezone: string;
  workspaceId: string;
  workspaceName: string;
  workspaceStatus: string;
  workspaceCreatedAt: string;
  maxMembers: number;
  members: readonly WorkspaceMemberSummary[];
  invitations: readonly InvitationRow[];
  activityEvents: readonly WorkspaceActivityEventItem[];
  partnerCountsOnly: PartnerCountsOnlySummary;
  renderedAtMs: number;
}

function formatReadableDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function PeopleWorkspaceClient({
  currentUserId,
  currentDisplayName,
  currentTimezone,
  workspaceName,
  workspaceStatus,
  workspaceCreatedAt,
  maxMembers,
  members,
  invitations,
  activityEvents,
  partnerCountsOnly,
  renderedAtMs,
}: PeopleWorkspaceClientProps) {
  const router = useRouter();
  const [inviteModalOpen, setInviteModalOpen] = React.useState(false);
  const [editingTitle, setEditingTitle] = React.useState(false);
  const [titleInput, setTitleInput] = React.useState(workspaceName);
  const [freshInvite, setFreshInvite] =
    React.useState<CreatedInvitationSummary | null>(null);
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);
  const [resendingId, setResendingId] = React.useState<string | null>(null);
  const [revokeTarget, setRevokeTarget] = React.useState<InvitationRow | null>(
    null,
  );
  const [leaveConfirmOpen, setLeaveConfirmOpen] = React.useState(false);
  const [closeConfirmOpen, setCloseConfirmOpen] = React.useState(false);
  const [isSavingTitle, startTitleTransition] = React.useTransition();

  const currentMember = members.find((m) => m.userId === currentUserId);
  const partner = members.find((m) => m.userId !== currentUserId) ?? null;
  const isOwner = currentMember?.role === "owner";
  const hasOpenSeat =
    members.length < maxMembers && workspaceStatus === "active";

  async function copyText(text: string, key: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      toast.success(`${label} copied`);
      setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2200);
    } catch {
      toast.error("Could not copy automatically");
    }
  }

  function handleSaveWorkspaceName(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (titleInput.trim().length < 2) {
      toast.error("Give your shared workspace a name (at least 2 characters).");
      return;
    }

    startTitleTransition(async () => {
      const result = await updateProfileSettingsAction({
        displayName: currentDisplayName || "Partner",
        timezone: currentTimezone,
        workspaceName: titleInput.trim(),
      });

      if (!result.ok) {
        toast.error(result.error ?? "Could not rename workspace.");
        return;
      }

      toast.success("Workspace name updated");
      setEditingTitle(false);
      router.refresh();
    });
  }

  async function handleResend(inv: InvitationRow) {
    setResendingId(inv.id);
    const result = await resendInvitationAction(inv.id);
    setResendingId(null);

    if (!result.ok || !result.data) {
      toast.error(result.error ?? "Could not resend invitation.");
      return;
    }

    setFreshInvite(result.data);
    toast.success(`Generated fresh invitation for ${inv.invited_email}`);
    router.refresh();
  }

  async function handleConfirmRevoke() {
    if (!revokeTarget) return;
    const result = await revokeInvitationAction(revokeTarget.id);
    if (!result.ok) {
      toast.error(result.error ?? "Could not revoke invitation.");
      return;
    }
    if (freshInvite?.id === revokeTarget.id) {
      setFreshInvite(null);
    }
    toast.info(`Invitation for ${revokeTarget.invited_email} revoked`);
    setRevokeTarget(null);
    router.refresh();
  }

  async function handleConfirmLeave() {
    const result = await leaveWorkspaceAction();
    if (!result.ok) {
      toast.error(result.error ?? "Could not leave workspace.");
      setLeaveConfirmOpen(false);
      return;
    }
    toast.info("You have left the shared workspace");
    setLeaveConfirmOpen(false);
    router.push(result.redirectTo ?? "/setup");
    router.refresh();
  }

  async function handleConfirmClose() {
    const result = await closeWorkspaceAction();
    if (!result.ok) {
      toast.error(result.error ?? "Could not close workspace.");
      setCloseConfirmOpen(false);
      return;
    }
    toast.info("Workspace closed");
    setCloseConfirmOpen(false);
    router.push(result.redirectTo ?? "/setup");
    router.refresh();
  }

  return (
    <div className="space-y-8">
      {/* 1. Workspace Overview */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle className="text-2xl">{workspaceName}</CardTitle>
                <Badge
                  variant={workspaceStatus === "active" ? "done" : "outline"}
                >
                  {workspaceStatus === "active" ? "Active workspace" : "Closed"}
                </Badge>
              </div>
              <CardDescription>
                Created {formatReadableDate(workspaceCreatedAt)} ·{" "}
                {members.length} of {maxMembers} partners connected
              </CardDescription>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <AvatarGroup
                size="sm"
                items={members.map((m, idx) => ({
                  id: m.userId,
                  name: m.displayName,
                  initials: m.initials,
                  src: m.avatarUrl,
                  tone: idx === 0 ? "primary" : "accent",
                }))}
              />
              {hasOpenSeat ? (
                <AppButton
                  size="sm"
                  leftIcon={<UserPlus />}
                  onClick={() => setInviteModalOpen(true)}
                >
                  Invite partner
                </AppButton>
              ) : null}
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {editingTitle ? (
            <form
              onSubmit={handleSaveWorkspaceName}
              className="flex flex-col gap-3 rounded-lg border border-border bg-background p-4 sm:flex-row sm:items-end"
            >
              <div className="flex-1">
                <InputField
                  label="Shared workspace name"
                  value={titleInput}
                  disabled={isSavingTitle}
                  onChange={(e) => setTitleInput(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-2">
                <AppButton
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isSavingTitle}
                  onClick={() => {
                    setTitleInput(workspaceName);
                    setEditingTitle(false);
                  }}
                >
                  Cancel
                </AppButton>
                <AppButton
                  type="submit"
                  size="sm"
                  loading={isSavingTitle}
                  loadingText="Saving…"
                >
                  Save name
                </AppButton>
              </div>
            </form>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-background px-4 py-3 text-xs text-text-secondary">
              <span>
                Both partners have equal rights to create, edit, and update
                shared goals, plans, activities, and savings ledgers. Personal
                private entries always remain private.
              </span>
              <div className="flex items-center gap-2">
                <AppButton
                  variant="ghost"
                  size="sm"
                  onClick={() => setEditingTitle(true)}
                >
                  Rename notebook
                </AppButton>
                <AppButton
                  asChild
                  variant="outline"
                  size="sm"
                  leftIcon={<Settings />}
                >
                  <Link href="/settings/privacy">Privacy settings</Link>
                </AppButton>
              </div>
            </div>
          )}

          {partner &&
          (partnerCountsOnly.goalsCount > 0 ||
            partnerCountsOnly.completedCommitmentsCount > 0) ? (
            <div className="rounded-lg border border-border bg-surface-subtle px-4 py-3 text-xs text-text-secondary">
              <strong className="font-medium text-text-primary">
                {partner.displayName}&apos;s counts-only summary:
              </strong>{" "}
              {partnerCountsOnly.goalsCount} personal{" "}
              {partnerCountsOnly.goalsCount === 1 ? "goal" : "goals"} in motion
              · {partnerCountsOnly.completedCommitmentsCount} completed{" "}
              {partnerCountsOnly.completedCommitmentsCount === 1
                ? "commitment"
                : "commitments"}{" "}
              (titles and details remain private).
            </div>
          ) : null}
        </CardContent>
      </Card>

      {/* 2. People / Member Cards */}
      <section aria-labelledby="members-heading" className="space-y-3">
        <SectionHeader
          id="members-heading"
          title="People in this notebook"
          description="Your private two-person collaboration circle."
        />

        <div className="grid gap-4 sm:grid-cols-2">
          {members.map((member, idx) => (
            <Card key={member.userId}>
              <CardContent className="space-y-3.5 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Avatar
                      name={member.displayName}
                      initials={member.initials}
                      src={member.avatarUrl}
                      tone={idx === 0 ? "primary" : "accent"}
                      size="lg"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-serif text-lg font-medium text-text-primary">
                        {member.displayName}
                        {member.isCurrentUser ? " (You)" : ""}
                      </p>
                      <p className="truncate text-xs text-text-secondary">
                        {member.email}
                      </p>
                    </div>
                  </div>
                  <Badge variant={member.role === "owner" ? "primary" : "done"}>
                    {member.role === "owner" ? "Creator" : "Partner"}
                  </Badge>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-text-secondary">
                  <span>Joined {formatReadableDate(member.joinedAt)}</span>
                  <span className="font-medium text-success">
                    Invitation accepted · Active
                  </span>
                </div>

                {member.isCurrentUser ? (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <AppButton asChild variant="outline" size="sm">
                      <Link href="/settings/profile">Edit my profile</Link>
                    </AppButton>
                    {!isOwner || members.length <= 1 ? (
                      <AppButton
                        variant="ghost"
                        size="sm"
                        leftIcon={<LogOut />}
                        onClick={() => setLeaveConfirmOpen(true)}
                      >
                        Leave workspace
                      </AppButton>
                    ) : null}
                  </div>
                ) : null}
              </CardContent>
            </Card>
          ))}

          {hasOpenSeat ? (
            <Card className="border-dashed">
              <CardContent className="flex h-full flex-col justify-between gap-4 p-5">
                <div className="space-y-1.5">
                  <div className="flex size-10 items-center justify-center rounded-full bg-surface-subtle text-text-secondary">
                    <Users className="size-4" aria-hidden="true" />
                  </div>
                  <h3 className="font-serif text-lg font-medium text-text-primary">
                    Partner seat open
                  </h3>
                  <p className="text-xs leading-relaxed text-text-secondary">
                    Invite your partner to plan shared goals, activities,
                    projects, and savings together. Your private records stay
                    untouched.
                  </p>
                </div>
                <div>
                  <AppButton
                    variant="outline"
                    size="sm"
                    leftIcon={<UserPlus />}
                    onClick={() => setInviteModalOpen(true)}
                  >
                    Invite someone
                  </AppButton>
                </div>
              </CardContent>
            </Card>
          ) : null}
        </div>
      </section>

      {/* 3. Fresh Resent Link Banner + Invitations List */}
      <section aria-labelledby="invitations-heading" className="space-y-3">
        <SectionHeader
          id="invitations-heading"
          title="Invitations"
          description="Pending, accepted, expired, and revoked workspace invitations."
          action={
            hasOpenSeat ? (
              <AppButton
                variant="outline"
                size="sm"
                leftIcon={<UserPlus />}
                onClick={() => setInviteModalOpen(true)}
              >
                New invitation
              </AppButton>
            ) : undefined
          }
        />

        {freshInvite ? (
          <div className="space-y-3 rounded-lg border border-primary/30 bg-primary-subtle/35 p-4">
            {freshInvite.emailDelivery.sent ? (
              <InlineMessage tone="success" title="Invitation email sent">
                Sent to <strong>{freshInvite.invitedEmail}</strong>.
              </InlineMessage>
            ) : (
              <InlineMessage
                tone="warning"
                title={
                  freshInvite.emailDelivery.providerConfigured
                    ? "Email delivery failed — share link manually"
                    : "Email provider not configured — share this one-time link"
                }
              >
                {freshInvite.emailDelivery.errorMessage ??
                  freshInvite.emailDelivery.setupInstructions}
              </InlineMessage>
            )}
            <div className="flex flex-wrap items-center gap-2 rounded-md border border-border bg-surface px-3 py-2">
              <span className="break-all font-mono text-xs text-text-primary">
                {freshInvite.inviteUrl}
              </span>
              <div className="ml-auto flex flex-wrap items-center gap-2">
                <AppButton
                  variant="outline"
                  size="sm"
                  leftIcon={copiedKey === "fresh-token" ? <Check /> : <Copy />}
                  onClick={() =>
                    copyText(
                      freshInvite.inviteCode,
                      "fresh-token",
                      "Invitation token",
                    )
                  }
                >
                  Copy token
                </AppButton>
                <AppButton
                  size="sm"
                  leftIcon={copiedKey === "fresh-url" ? <Check /> : <Link2 />}
                  onClick={() =>
                    copyText(
                      freshInvite.inviteUrl,
                      "fresh-url",
                      "Invitation link",
                    )
                  }
                >
                  Copy link
                </AppButton>
              </div>
            </div>
          </div>
        ) : null}

        {invitations.length === 0 ? (
          <EmptyState
            size="sm"
            icon={<UserPlus />}
            title="No invitations sent yet"
            description="When you invite your partner, you can track its status, resend a fresh link, or revoke it anytime here."
          />
        ) : (
          <Card>
            <CardContent className="divide-y divide-border p-0">
              {invitations.map((inv) => {
                const isExpired =
                  inv.status === "pending" &&
                  new Date(inv.expires_at).getTime() <= renderedAtMs;
                const statusLabel = isExpired
                  ? "Invitation expired"
                  : inv.status === "pending"
                    ? "Invitation pending"
                    : inv.status === "accepted"
                      ? "Invitation accepted"
                      : "Invitation revoked";

                const canResend =
                  hasOpenSeat &&
                  (inv.status === "pending" ||
                    inv.status === "revoked" ||
                    isExpired);

                return (
                  <div
                    key={inv.id}
                    className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-sm font-medium text-text-primary">
                          {inv.invited_email}
                        </span>
                        <Badge
                          variant={
                            inv.status === "accepted"
                              ? "done"
                              : inv.status === "pending" && !isExpired
                                ? "primary"
                                : isExpired
                                  ? "attention"
                                  : "outline"
                          }
                        >
                          {statusLabel}
                        </Badge>
                      </div>
                      <p className="text-xs text-text-secondary">
                        Token hash ref:{" "}
                        <span className="font-mono text-text-primary">
                          {inv.code_hint}
                        </span>{" "}
                        · Sent {formatReadableDate(inv.created_at)} ·{" "}
                        {inv.status === "accepted" && inv.accepted_at
                          ? `Accepted ${formatReadableDate(inv.accepted_at)}`
                          : `Expires ${formatReadableDate(inv.expires_at)}`}
                        {inv.resent_count > 0
                          ? ` · Resent ${inv.resent_count}×`
                          : ""}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {canResend ? (
                        <AppButton
                          variant="outline"
                          size="sm"
                          loading={resendingId === inv.id}
                          loadingText="Resending…"
                          leftIcon={<RefreshCw />}
                          onClick={() => void handleResend(inv)}
                        >
                          Resend
                        </AppButton>
                      ) : null}

                      {inv.status === "pending" && !isExpired ? (
                        <AppButton
                          variant="ghost"
                          size="sm"
                          leftIcon={<XCircle />}
                          onClick={() => setRevokeTarget(inv)}
                        >
                          Revoke
                        </AppButton>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        )}
      </section>

      {/* 4. Shared Collaboration Activity History */}
      <section aria-labelledby="history-heading" className="space-y-3">
        <SectionHeader
          id="history-heading"
          title="Shared collaboration history"
          description="Updates across your shared goals, projects, activities, and savings. Private records never appear here."
        />

        {activityEvents.length === 0 ? (
          <EmptyState
            size="sm"
            icon={<History />}
            title="No shared activity recorded yet"
            description="As you and your partner create shared goals, complete milestones, or record savings contributions, a calm shared timeline appears here."
          />
        ) : (
          <Card>
            <CardContent className="divide-y divide-border p-0">
              {activityEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-start gap-3 px-4 py-3.5 text-sm"
                >
                  <Avatar
                    name={ev.actorName}
                    initials={ev.actorInitials}
                    size="xs"
                    className="mt-0.5"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-text-primary">
                      <strong className="font-medium">{ev.actorName}</strong>{" "}
                      {ev.summary.replace(
                        new RegExp(`^${ev.actorName}\\s+`, "i"),
                        "",
                      )}
                    </p>
                    <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-text-muted">
                      <Clock className="size-3" aria-hidden="true" />
                      <span>{formatReadableDate(ev.createdAt)}</span>
                    </p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </section>

      {/* 5. Workspace Lifecycle Controls (Owner Close Workspace) */}
      {isOwner ? (
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-base">Workspace lifecycle</CardTitle>
            <CardDescription>
              Closing this workspace revokes pending invitations and ends shared
              access for all members.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AppButton
              variant="outline"
              size="sm"
              leftIcon={<ShieldAlert />}
              onClick={() => setCloseConfirmOpen(true)}
            >
              Close workspace
            </AppButton>
          </CardContent>
        </Card>
      ) : null}

      <InvitePartnerModal
        open={inviteModalOpen}
        onOpenChange={setInviteModalOpen}
        workspaceName={workspaceName}
        onInvited={(summary) => setFreshInvite(summary)}
      />

      <ConfirmationDialog
        open={Boolean(revokeTarget)}
        onOpenChange={(open) => {
          if (!open) setRevokeTarget(null);
        }}
        title="Revoke this invitation?"
        description={
          revokeTarget
            ? `The invitation link for ${revokeTarget.invited_email} will stop working immediately.`
            : ""
        }
        consequenceNote="You can resend a fresh invitation token whenever you are ready."
        confirmLabel="Revoke invitation"
        destructive
        onConfirm={handleConfirmRevoke}
      />

      <ConfirmationDialog
        open={leaveConfirmOpen}
        onOpenChange={setLeaveConfirmOpen}
        title="Leave this shared workspace?"
        description={`You will lose access to shared records in ${workspaceName}.`}
        consequenceNote="Your partner will no longer see you as an active collaborator unless you are re-invited."
        confirmLabel="Leave workspace"
        destructive
        onConfirm={handleConfirmLeave}
      />

      <ConfirmationDialog
        open={closeConfirmOpen}
        onOpenChange={setCloseConfirmOpen}
        title={`Close "${workspaceName}"?`}
        description="Closing this workspace immediately ends shared access and revokes any pending invitations."
        consequenceNote="Use this only if you both intend to retire this shared notebook."
        confirmLabel="Close workspace"
        destructive
        onConfirm={handleConfirmClose}
      />
    </div>
  );
}
