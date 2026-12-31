"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { MailCheck } from "lucide-react";
import { toast } from "sonner";
import { signUpAction } from "@/features/auth/actions";
import { signUpSchema, TIMEZONE_OPTIONS } from "@/lib/validation/schemas";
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

interface FieldErrors {
  displayName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  inviteCode?: string;
}

export function SignUpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const inviteFromUrl = searchParams.get("invite") ?? "";
  const emailFromUrl = searchParams.get("email") ?? "";

  const [displayName, setDisplayName] = React.useState("");
  const [email, setEmail] = React.useState(emailFromUrl);
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [timezone, setTimezone] = React.useState<string>("Africa/Lagos");
  const [errors, setErrors] = React.useState<FieldErrors>({});
  const [formError, setFormError] = React.useState<string | null>(null);
  const [confirmationEmail, setConfirmationEmail] = React.useState<
    string | null
  >(null);
  const [isPending, startTransition] = React.useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const payload = {
      displayName,
      email,
      password,
      confirmPassword,
      timezone,
      inviteCode: inviteFromUrl || undefined,
    };

    const parsed = signUpSchema.safeParse(payload);
    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof FieldErrors;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});

    startTransition(async () => {
      const result = await signUpAction(parsed.data);

      if (!result.ok) {
        if (result.fieldErrors) {
          setErrors(result.fieldErrors as FieldErrors);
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

      toast.success(
        inviteFromUrl
          ? "Account created & workspace joined"
          : "Account created — let's set up your notebook",
      );
      router.push(result.redirectTo ?? "/setup");
      router.refresh();
    });
  }

  if (confirmationEmail) {
    return (
      <Card>
        <CardHeader>
          <div className="mb-2 flex size-11 items-center justify-center rounded-full bg-primary-subtle text-primary">
            <MailCheck className="size-5" aria-hidden="true" />
          </div>
          <CardTitle className="text-2xl">Check your email</CardTitle>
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
            {inviteFromUrl
              ? "Open the link in your email to confirm your address and automatically finish joining your partner's shared notebook."
              : "Open the link in your email to confirm your address and finish setting up your shared notebook."}
          </p>
          <AppButton asChild variant="outline" fullWidth>
            <Link
              href={
                inviteFromUrl
                  ? `/sign-in?invite=${encodeURIComponent(inviteFromUrl)}&email=${encodeURIComponent(confirmationEmail)}`
                  : `/sign-in?email=${encodeURIComponent(confirmationEmail)}`
              }
            >
              Return to sign in
            </Link>
          </AppButton>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl">
          {inviteFromUrl
            ? "Create account & accept invite"
            : "Create your account"}
        </CardTitle>
        <CardDescription>
          {inviteFromUrl
            ? "Create your private login to join your partner's shared Our Growth notebook."
            : "Start a private shared notebook for you and your partner. You'll name your workspace and invite your partner next."}
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit} noValidate>
        <CardContent className="space-y-4">
          {inviteFromUrl ? (
            <InlineMessage tone="info" title="Partner invitation verified">
              Joining with code{" "}
              <strong className="font-mono font-medium">
                {inviteFromUrl.toUpperCase()}
              </strong>
              .
            </InlineMessage>
          ) : null}

          {formError ? (
            <InlineMessage tone="error" title="Could not create account">
              {formError}
            </InlineMessage>
          ) : null}

          <InputField
            id="signup-name"
            label="Your name"
            type="text"
            autoComplete="given-name"
            placeholder="e.g. Ada"
            value={displayName}
            disabled={isPending}
            onChange={(event) => setDisplayName(event.target.value)}
            helpText="How your name appears beside shared reflections and goals."
            error={errors.displayName}
          />

          <InputField
            id="signup-email"
            label="Email address"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            readOnly={Boolean(inviteFromUrl && emailFromUrl)}
            disabled={isPending}
            onChange={(event) => setEmail(event.target.value)}
            error={errors.email}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <InputField
              id="signup-password"
              label="Password"
              type="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              value={password}
              disabled={isPending}
              onChange={(event) => setPassword(event.target.value)}
              error={errors.password}
            />

            <InputField
              id="signup-confirm-password"
              label="Confirm password"
              type="password"
              autoComplete="new-password"
              placeholder="Repeat password"
              value={confirmPassword}
              disabled={isPending}
              onChange={(event) => setConfirmPassword(event.target.value)}
              error={errors.confirmPassword}
            />
          </div>

          <SelectField
            id="signup-timezone"
            label="Timezone"
            value={timezone}
            disabled={isPending}
            onValueChange={setTimezone}
            options={TIMEZONE_OPTIONS.map((tz) => ({ value: tz, label: tz }))}
          />

          <AppButton
            type="submit"
            fullWidth
            loading={isPending}
            loadingText="Creating account…"
          >
            {inviteFromUrl
              ? "Create account & join notebook"
              : "Create account & continue"}
          </AppButton>
        </CardContent>
      </form>

      <CardFooter className="flex flex-col items-start gap-2 border-t border-border pt-4 text-xs text-text-secondary">
        <p>
          Already have an account?{" "}
          <Link
            href={
              inviteFromUrl
                ? `/sign-in?invite=${encodeURIComponent(inviteFromUrl)}${
                    email ? `&email=${encodeURIComponent(email)}` : ""
                  }`
                : "/sign-in"
            }
            className="font-medium text-primary underline underline-offset-4 hover:text-primary-hover"
          >
            Sign in
          </Link>
        </p>
        {!inviteFromUrl ? (
          <p>
            Joining your partner&apos;s existing notebook?{" "}
            <Link
              href="/invite"
              className="font-medium text-text-primary underline underline-offset-4"
            >
              Enter an invitation code
            </Link>
          </p>
        ) : null}
      </CardFooter>
    </Card>
  );
}
