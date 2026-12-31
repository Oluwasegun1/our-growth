"use client";

import * as React from "react";
import { Check, Copy, Link2, MailPlus, ShieldCheck, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import {
  createPartnerInvitationAction,
  type CreatedInvitationSummary,
} from "@/features/auth/actions";
import { Modal } from "@/components/ui/modal";
import { AppButton } from "@/components/ui/app-button";
import { InputField } from "@/components/forms/input-field";
import { TextAreaField } from "@/components/forms/textarea-field";
import { InlineMessage } from "@/components/feedback/inline-message";

export interface InvitePartnerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workspaceName?: string;
  onInvited?: (summary: CreatedInvitationSummary) => void;
}

export function InvitePartnerModal({
  open,
  onOpenChange,
  workspaceName = "your shared workspace",
  onInvited,
}: InvitePartnerModalProps) {
  const router = useRouter();
  const [invitedEmail, setInvitedEmail] = React.useState("");
  const [personalNote, setPersonalNote] = React.useState("");
  const [emailError, setEmailError] = React.useState<string | undefined>();
  const [formError, setFormError] = React.useState<string | null>(null);
  const [created, setCreated] =
    React.useState<CreatedInvitationSummary | null>(null);
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);
  const [isPending, startTransition] = React.useTransition();

  function handleClose(nextOpen: boolean) {
    if (!nextOpen) {
      setInvitedEmail("");
      setPersonalNote("");
      setEmailError(undefined);
      setFormError(null);
      setCreated(null);
      setCopiedKey(null);
    }
    onOpenChange(nextOpen);
  }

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

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setEmailError(undefined);
    setFormError(null);

    startTransition(async () => {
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

      setCreated(result.data);
      onInvited?.(result.data);
      router.refresh();
    });
  }

  return (
    <Modal
      open={open}
      onOpenChange={handleClose}
      title={created ? "Invitation ready to share" : "Invite your partner"}
      description={
        created
          ? `Valid for 7 days exclusively for ${created.invitedEmail}.`
          : `Invite someone you trust to collaborate inside ${workspaceName}.`
      }
      loading={isPending}
    >
      {created ? (
        <div className="space-y-4">
          {created.emailDelivery.sent ? (
            <InlineMessage tone="success" title="Invitation email sent">
              We sent a branded invitation email to{" "}
              <strong>{created.invitedEmail}</strong>. You can also copy the
              one-time link below directly.
            </InlineMessage>
          ) : (
            <InlineMessage
              tone="warning"
              title={
                created.emailDelivery.providerConfigured
                  ? "Email could not be delivered automatically"
                  : "Direct share required (no email provider configured)"
              }
            >
              {created.emailDelivery.errorMessage ??
                created.emailDelivery.setupInstructions}
            </InlineMessage>
          )}

          <div className="space-y-2 rounded-lg border border-border bg-surface-subtle p-3.5">
            <p className="text-xs font-medium text-text-primary">
              One-time secure invitation link &amp; token
            </p>
            <p className="text-xs text-text-secondary">
              For security, only a SHA-256 hash ({created.codeHint}) is stored
              in the database. Copy this link now before closing.
            </p>
            <p className="break-all rounded-md border border-border bg-surface px-3 py-2 font-mono text-xs text-text-primary">
              {created.inviteUrl}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <AppButton
                size="sm"
                leftIcon={copiedKey === "link" ? <Check /> : <Link2 />}
                onClick={() =>
                  copyText(created.inviteUrl, "link", "Invitation link")
                }
              >
                Copy invitation link
              </AppButton>
              <AppButton
                variant="outline"
                size="sm"
                leftIcon={copiedKey === "code" ? <Check /> : <Copy />}
                onClick={() =>
                  copyText(created.inviteCode, "code", "Invitation token")
                }
              >
                Copy token ({created.inviteCode})
              </AppButton>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <AppButton variant="outline" onClick={() => handleClose(false)}>
              Done
            </AppButton>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="flex items-start gap-3 rounded-lg border border-border bg-surface-subtle p-3.5 text-xs leading-relaxed text-text-secondary">
            <ShieldCheck
              className="mt-0.5 size-4 shrink-0 text-primary"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <p className="font-medium text-text-primary">
                What joining grants access to
              </p>
              <p>
                This invites them into your shared workspace — not just a single
                goal. Once accepted, both of you can view and collaborate on{" "}
                <strong>Shared</strong> goals, activities, projects, and savings
                plans. Everything marked <strong>Private</strong> stays visible
                only to its creator.
              </p>
            </div>
          </div>

          {formError ? (
            <InlineMessage tone="error" title="Could not send invitation">
              {formError}
            </InlineMessage>
          ) : null}

          <InputField
            id="modal-invite-email"
            label="Partner's email address"
            type="email"
            required
            startIcon={<MailPlus />}
            placeholder="partner@example.com"
            value={invitedEmail}
            disabled={isPending}
            onChange={(e) => setInvitedEmail(e.target.value)}
            helpText="Only an account with this verified email address can accept."
            error={emailError}
          />

          <TextAreaField
            id="modal-invite-note"
            label="Personal message"
            optional
            editorial
            rows={3}
            maxLength={500}
            showCount
            value={personalNote}
            disabled={isPending}
            onChange={(e) => setPersonalNote(e.target.value)}
            placeholder="Write a warm note to accompany your invitation…"
          />

          <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
            <AppButton
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => handleClose(false)}
            >
              Cancel
            </AppButton>
            <AppButton
              type="submit"
              leftIcon={<UserPlus />}
              loading={isPending}
              loadingText="Creating invitation…"
            >
              Send invitation
            </AppButton>
          </div>
        </form>
      )}
    </Modal>
  );
}
