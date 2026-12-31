"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { HeartHandshake, MailCheck, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import {
  acceptInvitationAction,
  signUpAction,
  verifyInvitationPreviewAction,
  type VerifiedInvitationPreview,
} from "@/features/auth/actions";
import {
  acceptInvitationSchema,
  signUpSchema,
  TIMEZONE_OPTIONS,
} from "@/lib/validation/schemas";
import { AppButton } from "@/components/ui/app-button";
import { InputField } from "@/components/forms/input-field";
import { SelectField } from "@/components/forms/select-field";
import { InlineMessage } from "@/components/feedback/inline-message";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface VerifyFieldErrors {
  inviteCode?: string;
  email?: string;
}

interface JoinFieldErrors {
  displayName?: string;
  password?: string;
  confirmPassword?: string;
}

export interface AcceptInvitationFormProps {
  initialCode?: string;
  initialEmail?: string;
  initialPreview?: VerifiedInvitationPreview | null;
  initialVerifyError?: string | null;
  currentUserEmail?: string | null;
  currentDisplayName?: string | null;
  currentTimezone?: string | null;
}

export function AcceptInvitationForm({
  initialCode = "",
  initialEmail = "",
  initialPreview = null,
  initialVerifyError = null,
  currentUserEmail = null,
  currentDisplayName = null,
  currentTimezone = null,
}: AcceptInvitationFormProps) {
  const router = useRouter();

  const [inviteCode, setInviteCode] = React.useState(initialCode);
  const [email, setEmail] = React.useState(
    initialEmail || currentUserEmail || "",
  );
  const [preview, setPreview] =
    React.useState<VerifiedInvitationPreview | null>(initialPreview);
  const [verifyErrors, setVerifyErrors] = React.useState<VerifyFieldErrors>({});
  const [formError, setFormError] = React.useState<string | null>(
    initialVerifyError,
  );

  // Onboarding fields for accepting the verified invitation
  const [displayName, setDisplayName] = React.useState(
    currentDisplayName ?? "",
  );
  const [timezone, setTimezone] = React.useState<string>(
    currentTimezone || "Africa/Lagos",
  );
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [joinErrors, setJoinErrors] = React.useState<JoinFieldErrors>({});
  const [confirmationEmail, setConfirmationEmail] = React.useState<
    string | null
  >(null);

  const [isPending, startTransition] = React.useTransition();

  function handleVerifySubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const parsed = acceptInvitationSchema.safeParse({ inviteCode, email });
    if (!parsed.success) {
      const nextErrors: VerifyFieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (field === "inviteCode" && !nextErrors.inviteCode) {
          nextErrors.inviteCode = issue.message;
        }
        if (field === "email" && !nextErrors.email) {
          nextErrors.email = issue.message;
        }
      }
      setVerifyErrors(nextErrors);
      return;
    }

    setVerifyErrors({});

    startTransition(async () => {
      const result = await verifyInvitationPreviewAction(parsed.data);
      if (!result.ok || !result.data) {
        if (result.fieldErrors) {
          setVerifyErrors(result.fieldErrors as VerifyFieldErrors);
        }
        if (result.error) {
          setFormError(result.error);
        }
        return;
      }

      setPreview(result.data);
      toast.success("Invitation verified");
    });
  }

  function handleAuthenticatedAccept(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!preview) return;
    setFormError(null);

    if (displayName.trim().length < 2) {
      setJoinErrors({
        displayName: "Please enter how you'd like to be addressed.",
      });
      return;
    }
    setJoinErrors({});

    startTransition(async () => {
      const result = await acceptInvitationAction({
        inviteCode: preview.inviteCode,
        displayName: displayName.trim(),
        timezone,
      });

      if (!result.ok) {
        setFormError(result.error ?? "Could not accept invitation.");
        return;
      }

      toast.success(`Joined ${preview.workspaceName}`);
      router.push(result.redirectTo ?? "/dashboard");
      router.refresh();
    });
  }

  function handleNewUserSignUpAndAccept(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    if (!preview) return;
    setFormError(null);

    const parsed = signUpSchema.safeParse({
      displayName,
      email: preview.invitedEmail,
      password,
      confirmPassword,
      timezone,
      inviteCode: preview.inviteCode,
    });

    if (!parsed.success) {
      const nextErrors: JoinFieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof JoinFieldErrors;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setJoinErrors(nextErrors);
      return;
    }

    setJoinErrors({});

    startTransition(async () => {
      const result = await signUpAction(parsed.data);

      if (!result.ok) {
        if (result.fieldErrors) {
          setJoinErrors(result.fieldErrors as JoinFieldErrors);
        }
        if (result.error) {
          setFormError(result.error);
        }
        return;
      }

      if (result.data?.requiresEmailConfirmation) {
        setConfirmationEmail(result.data.email);
        toast.success("Confirmation email sent");
        return;
      }

      toast.success(`Welcome to ${preview.workspaceName}`);
      router.push(result.redirectTo ?? "/dashboard");
      router.refresh();
    });
  }

  if (confirmationEmail && preview) {
    return (
      <Card>
        <CardHeader>
          <div className="mb-2 flex size-11 items-center justify-center rounded-full bg-primary-subtle text-primary">
            <MailCheck className="size-5" aria-hidden="true" />
          </div>
          <CardTitle className="text-2xl">Confirm your email to join</CardTitle>
          <CardDescription>
            We sent a confirmation link to{" "}
            <strong className="font-medium text-text-primary">
              {confirmationEmail}
            </strong>
            .
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm leading-relaxed text-text-secondary">
            Click the confirmation link in your inbox to finish joining{" "}
            <strong className="font-medium text-text-primary">
              {preview.workspaceName}
            </strong>{" "}
            with {preview.inviterName}.
          </p>
          <AppButton asChild variant="outline" fullWidth>
            <Link
              href={`/sign-in?invite=${encodeURIComponent(preview.inviteCode)}&email=${encodeURIComponent(preview.invitedEmail)}`}
            >
              Sign in after confirming
            </Link>
          </AppButton>
        </CardContent>
      </Card>
    );
  }

  if (preview) {
    const emailMatchesSession =
      Boolean(currentUserEmail) &&
      currentUserEmail?.toLowerCase() === preview.invitedEmail.toLowerCase();
    const signedInDifferentAccount =
      Boolean(currentUserEmail) && !emailMatchesSession;

    return (
      <Card>
        <CardHeader>
          <div className="mb-2 flex size-10 items-center justify-center rounded-full bg-primary-subtle text-primary">
            <HeartHandshake className="size-5" aria-hidden="true" />
          </div>
          <CardTitle className="text-2xl">
            Join {preview.workspaceName}
          </CardTitle>
          <CardDescription>
            <strong className="font-medium text-text-primary">
              {preview.inviterName}
            </strong>{" "}
            invited{" "}
            <strong className="font-medium text-text-primary">
              {preview.invitedEmail}
            </strong>{" "}
            to share this Our Growth notebook.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-lg border border-border bg-surface-subtle p-3.5 text-xs leading-relaxed text-text-secondary">
            <ShieldCheck
              className="mt-0.5 size-4 shrink-0 text-primary"
              aria-hidden="true"
            />
            <span>
              Joining connects you to <strong>{preview.workspaceName}</strong>{" "}
              so you can collaborate on shared goals, activities, projects, and
              savings plans. Your personal private records always stay private.
            </span>
          </div>

          {preview.personalNote ? (
            <blockquote className="rounded-lg border border-border bg-surface-subtle px-4 py-3 font-serif text-[16px] italic leading-relaxed text-text-primary">
              &ldquo;{preview.personalNote}&rdquo;
            </blockquote>
          ) : null}

          {formError ? (
            <InlineMessage tone="error" title="Could not join workspace">
              {formError}
            </InlineMessage>
          ) : null}

          {signedInDifferentAccount ? (
            <div className="space-y-3">
              <InlineMessage
                tone="warning"
                title="Signed in with a different email"
              >
                You are currently signed in as{" "}
                <strong>{currentUserEmail}</strong>, while this invitation is
                for <strong>{preview.invitedEmail}</strong>. Sign out first to
                accept with the invited email.
              </InlineMessage>
              <form action="/auth/signout" method="post">
                <AppButton type="submit" variant="outline" fullWidth>
                  Sign out of {currentUserEmail}
                </AppButton>
              </form>
            </div>
          ) : emailMatchesSession ? (
            <form
              onSubmit={handleAuthenticatedAccept}
              className="space-y-4"
              noValidate
            >
              <InputField
                id="accept-display-name"
                label="Your name in the notebook"
                value={displayName}
                disabled={isPending}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Tobi"
                error={joinErrors.displayName}
              />

              <SelectField
                id="accept-timezone"
                label="Timezone"
                value={timezone}
                disabled={isPending}
                onValueChange={setTimezone}
                options={TIMEZONE_OPTIONS.map((tz) => ({
                  value: tz,
                  label: tz,
                }))}
              />

              <AppButton
                type="submit"
                fullWidth
                loading={isPending}
                loadingText="Joining notebook…"
              >
                Accept &amp; open shared notebook
              </AppButton>
            </form>
          ) : (
            <form
              onSubmit={handleNewUserSignUpAndAccept}
              className="space-y-4"
              noValidate
            >
              <InputField
                id="invite-join-name"
                label="Your name"
                autoComplete="given-name"
                placeholder="e.g. Tobi"
                value={displayName}
                disabled={isPending}
                onChange={(e) => setDisplayName(e.target.value)}
                error={joinErrors.displayName}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <InputField
                  id="invite-join-password"
                  label="Create password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="At least 8 characters"
                  value={password}
                  disabled={isPending}
                  onChange={(e) => setPassword(e.target.value)}
                  error={joinErrors.password}
                />

                <InputField
                  id="invite-join-confirm"
                  label="Confirm password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Repeat password"
                  value={confirmPassword}
                  disabled={isPending}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  error={joinErrors.confirmPassword}
                />
              </div>

              <SelectField
                id="invite-join-timezone"
                label="Timezone"
                value={timezone}
                disabled={isPending}
                onValueChange={setTimezone}
                options={TIMEZONE_OPTIONS.map((tz) => ({
                  value: tz,
                  label: tz,
                }))}
              />

              <AppButton
                type="submit"
                fullWidth
                loading={isPending}
                loadingText="Creating account & joining…"
              >
                Create account &amp; join notebook
              </AppButton>
            </form>
          )}
        </CardContent>

        <CardFooter className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4 text-xs text-text-secondary">
          <button
            type="button"
            onClick={() => {
              setPreview(null);
              setFormError(null);
            }}
            className="font-medium text-text-secondary underline underline-offset-4 hover:text-text-primary cursor-pointer"
          >
            Use a different code
          </button>

          {!currentUserEmail ? (
            <p>
              Already have an account?{" "}
              <Link
                href={`/sign-in?invite=${encodeURIComponent(preview.inviteCode)}&email=${encodeURIComponent(preview.invitedEmail)}`}
                className="font-medium text-primary underline underline-offset-4"
              >
                Sign in to accept
              </Link>
            </p>
          ) : null}
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl">Accept invitation</CardTitle>
        <CardDescription>
          Join your partner&apos;s private Our Growth workspace using the code
          and email address they invited.
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleVerifySubmit} noValidate>
        <CardContent className="space-y-4">
          {formError ? (
            <InlineMessage tone="error" title="Invitation check failed">
              {formError}
            </InlineMessage>
          ) : null}

          <InputField
            id="invite-code"
            label="Invitation code"
            type="text"
            placeholder="e.g. GROW-7K4M-9P2X"
            value={inviteCode}
            disabled={isPending}
            onChange={(event) =>
              setInviteCode(event.target.value.toUpperCase())
            }
            error={verifyErrors.inviteCode}
          />

          <InputField
            id="invite-email"
            label="Invited email address"
            type="email"
            autoComplete="email"
            placeholder="partner@example.com"
            value={email}
            disabled={isPending}
            onChange={(event) => setEmail(event.target.value)}
            error={verifyErrors.email}
          />

          <AppButton
            type="submit"
            fullWidth
            loading={isPending}
            loadingText="Verifying invitation…"
          >
            Verify invitation
          </AppButton>
        </CardContent>
      </form>

      <CardFooter className="flex flex-col items-start gap-2 border-t border-border pt-4 text-xs text-text-secondary">
        <p>
          Already accepted your invite?{" "}
          <Link
            href="/sign-in"
            className="font-medium text-primary underline underline-offset-4 hover:text-primary-hover"
          >
            Sign in
          </Link>
        </p>
        <p>
          Setting up a brand-new shared notebook instead?{" "}
          <Link
            href="/sign-up"
            className="font-medium text-text-primary underline underline-offset-4"
          >
            Create founder account
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
