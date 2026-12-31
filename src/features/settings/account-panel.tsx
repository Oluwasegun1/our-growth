"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  Copy,
  Link2,
  LogOut,
  MailPlus,
  UserPlus,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  createPartnerInvitationAction,
  revokeInvitationAction,
  type CreatedInvitationSummary,
} from "@/features/auth/actions";
import type {
  InvitationRow,
  WorkspaceMemberSummary,
} from "@/features/auth/queries";
import { AppButton } from "@/components/ui/app-button";
import { Avatar } from "@/components/ui/avatar";
import { AvatarGroup } from "@/components/ui/avatar-group";
import { Badge } from "@/components/ui/badge";
import { InputField } from "@/components/forms/input-field";
import { TextAreaField } from "@/components/forms/textarea-field";
import { ConfirmationDialog } from "@/components/feedback/confirmation-dialog";
import { InlineMessage } from "@/components/feedback/inline-message";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export interface AccountPanelProps {
  userEmail: string;
  workspaceName: string;
  maxMembers: number;
  members: readonly WorkspaceMemberSummary[];
  invitations: readonly InvitationRow[];
  appUrl: string;
  renderedAtMs: number;
}

export function AccountPanel({
  userEmail,
  workspaceName,
  maxMembers,
  members,
  invitations,
  appUrl,
  renderedAtMs,
}: AccountPanelProps) {
  const router = useRouter();

  const [invitedEmail, setInvitedEmail] = React.useState("");
  const [personalNote, setPersonalNote] = React.useState("");
  const [emailError, setEmailError] = React.useState<string | undefined>();
  const [formError, setFormError] = React.useState<string | null>(null);
  const [latestCreated, setLatestCreated] =
    React.useState<CreatedInvitationSummary | null>(null);
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);
  const [revokeTarget, setRevokeTarget] = React.useState<InvitationRow | null>(
    null,
  );
  const [isCreating, startCreateTransition] = React.useTransition();

  const hasOpenPartnerSlot = members.length < maxMembers;

  async function copyToClipboard(text: string, key: string, label: string) {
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

  function handleCreateInvitation(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setEmailError(undefined);
    setFormError(null);

    startCreateTransition(async () => {
      const result = await createPartnerInvitationAction({
        invitedEmail,
        personalNote: personalNote || undefined,
      });

      if (!result.ok || !result.data) {
        if (result.fieldErrors?.invitedEmail) {
          setEmailError(result.fieldErrors.invitedEmail);
        }
        if (result.error) {
          setFormError(result.error);
        }
        return;
      }

      setLatestCreated(result.data);
      setInvitedEmail("");
      setPersonalNote("");
      toast.success("Partner invitation created", {
        description: result.data.emailDispatched
          ? "Email sent and shareable invite link generated."
          : "Share the invitation link or code directly with your partner.",
      });
      router.refresh();
    });
  }

  async function handleConfirmRevoke() {
    if (!revokeTarget) return;
    const result = await revokeInvitationAction(revokeTarget.id);
    if (!result.ok) {
      toast.error(result.error ?? "Could not revoke invitation.");
      return;
    }
    toast.info(`Invitation for ${revokeTarget.invited_email} revoked`);
    setRevokeTarget(null);
    if (latestCreated?.id === revokeTarget.id) {
      setLatestCreated(null);
    }
    router.refresh();
  }

  return (
    <div className="space-y-6">
      {/* 1. Workspace Partners Card */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>{workspaceName}</CardTitle>
              <CardDescription>
                {members.length} of {maxMembers} partners connected in this
                shared notebook.
              </CardDescription>
            </div>
            <AvatarGroup
              items={members.map((m, idx) => ({
                id: m.userId,
                name: m.displayName,
                initials: m.initials,
                src: m.avatarUrl,
                tone: idx === 0 ? "primary" : "accent",
              }))}
            />
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {members.map((member, idx) => (
            <div
              key={member.userId}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-background px-3.5 py-3"
            >
              <div className="flex items-center gap-3">
                <Avatar
                  name={member.displayName}
                  initials={member.initials}
                  src={member.avatarUrl}
                  tone={idx === 0 ? "primary" : "accent"}
                  size="md"
                />
                <div>
                  <p className="text-sm font-medium text-text-primary">
                    {member.displayName}
                  </p>
                  <p className="text-xs text-text-secondary">{member.email}</p>
                </div>
              </div>
              <Badge variant={member.role === "owner" ? "primary" : "done"}>
                {member.role === "owner" ? "Founder" : "Partner"}
              </Badge>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* 2. Invite Partner Section */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>Partner invitations</CardTitle>
              <CardDescription>
                {hasOpenPartnerSlot
                  ? "Generate a private 7-day invitation code and link for your partner."
                  : "Both partner seats in this shared notebook are currently filled."}
              </CardDescription>
            </div>
            <Badge variant={hasOpenPartnerSlot ? "accent" : "done"}>
              {hasOpenPartnerSlot ? "1 spot open" : "Complete"}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          {latestCreated ? (
            <div className="space-y-3 rounded-lg border border-primary/30 bg-primary-subtle/40 p-4">
              <div className="space-y-1">
                <p className="text-sm font-medium text-text-primary">
                  Invitation ready for {latestCreated.invitedEmail}
                </p>
                <p className="text-xs leading-relaxed text-text-secondary">
                  {latestCreated.emailDispatched
                    ? "An invitation email was dispatched. You can also send the link or code below directly."
                    : "Share the direct invitation link or code below with your partner."}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 rounded-md border border-border bg-surface px-3 py-2">
                <span className="font-mono text-sm font-semibold tracking-wider text-primary">
                  {latestCreated.inviteCode}
                </span>
                <div className="ml-auto flex flex-wrap items-center gap-2">
                  <AppButton
                    variant="outline"
                    size="sm"
                    leftIcon={
                      copiedKey === "new-code" ? <Check /> : <Copy />
                    }
                    onClick={() =>
                      copyToClipboard(
                        latestCreated.inviteCode,
                        "new-code",
                        "Invite code",
                      )
                    }
                  >
                    Copy code
                  </AppButton>
                  <AppButton
                    size="sm"
                    leftIcon={
                      copiedKey === "new-link" ? <Check /> : <Link2 />
                    }
                    onClick={() =>
                      copyToClipboard(
                        latestCreated.inviteUrl,
                        "new-link",
                        "Invite link",
                      )
                    }
                  >
                    Copy invite link
                  </AppButton>
                </div>
              </div>
            </div>
          ) : null}

          {hasOpenPartnerSlot ? (
            <form
              onSubmit={handleCreateInvitation}
              className="space-y-4"
              noValidate
            >
              {formError ? (
                <InlineMessage tone="error" title="Could not create invitation">
                  {formError}
                </InlineMessage>
              ) : null}

              <InputField
                id="partner-invite-email"
                label="Partner's email address"
                type="email"
                placeholder="partner@example.com"
                startIcon={<MailPlus />}
                value={invitedEmail}
                disabled={isCreating}
                onChange={(e) => setInvitedEmail(e.target.value)}
                helpText="Only this email address will be allowed to accept the invitation."
                error={emailError}
              />

              <TextAreaField
                id="partner-invite-note"
                label="Personal welcome note"
                optional
                editorial
                rows={2}
                maxLength={500}
                showCount
                value={personalNote}
                disabled={isCreating}
                onChange={(e) => setPersonalNote(e.target.value)}
                placeholder="e.g. Looking forward to planning our reading and Master's milestones together."
              />

              <AppButton
                type="submit"
                leftIcon={<UserPlus />}
                loading={isCreating}
                loadingText="Creating invitation…"
              >
                Generate partner invitation
              </AppButton>
            </form>
          ) : null}

          {invitations.length > 0 ? (
            <div className="space-y-2.5 border-t border-border pt-4">
              <p className="text-xs font-medium uppercase tracking-wider text-text-muted">
                Invitation history
              </p>
              {invitations.map((inv) => {
                const isExpired =
                  inv.status === "pending" &&
                  new Date(inv.expires_at).getTime() <= renderedAtMs;
                const effectiveStatus = isExpired ? "expired" : inv.status;
                const shareUrl = `${appUrl}/invite?code=${encodeURIComponent(inv.invite_code)}&email=${encodeURIComponent(inv.invited_email)}`;

                return (
                  <div
                    key={inv.id}
                    className="flex flex-col gap-2.5 rounded-lg border border-border bg-background p-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-sm font-medium text-text-primary">
                          {inv.invited_email}
                        </span>
                        <Badge
                          variant={
                            effectiveStatus === "accepted"
                              ? "done"
                              : effectiveStatus === "pending"
                                ? "primary"
                                : "outline"
                          }
                        >
                          {effectiveStatus}
                        </Badge>
                      </div>
                      <p className="text-xs text-text-secondary">
                        Code:{" "}
                        <span className="font-mono font-medium text-text-primary">
                          {inv.invite_code}
                        </span>{" "}
                        · Expires{" "}
                        {new Date(inv.expires_at).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                    </div>

                    {effectiveStatus === "pending" ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <AppButton
                          variant="outline"
                          size="sm"
                          leftIcon={
                            copiedKey === inv.id ? <Check /> : <Link2 />
                          }
                          onClick={() =>
                            copyToClipboard(shareUrl, inv.id, "Invite link")
                          }
                        >
                          Copy link
                        </AppButton>
                        <AppButton
                          variant="ghost"
                          size="sm"
                          leftIcon={<XCircle />}
                          onClick={() => setRevokeTarget(inv)}
                        >
                          Revoke
                        </AppButton>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          ) : null}
        </CardContent>
      </Card>

      {/* 3. Active Session & Sign Out */}
      <Card>
        <CardHeader>
          <CardTitle>Session</CardTitle>
          <CardDescription>
            Signed in as{" "}
            <strong className="font-medium text-text-primary">
              {userEmail}
            </strong>
            .
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action="/auth/signout" method="post">
            <AppButton
              type="submit"
              variant="outline"
              leftIcon={<LogOut />}
            >
              Sign out of this device
            </AppButton>
          </form>
        </CardContent>
      </Card>

      <ConfirmationDialog
        open={Boolean(revokeTarget)}
        onOpenChange={(open) => {
          if (!open) setRevokeTarget(null);
        }}
        title="Revoke this invitation?"
        description={
          revokeTarget
            ? `The code ${revokeTarget.invite_code} for ${revokeTarget.invited_email} will stop working immediately.`
            : ""
        }
        consequenceNote="You can generate a fresh invitation code whenever you are ready."
        confirmLabel="Revoke invitation"
        destructive
        onConfirm={handleConfirmRevoke}
      />
    </div>
  );
}
