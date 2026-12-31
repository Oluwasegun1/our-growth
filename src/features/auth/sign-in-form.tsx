"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { signInAction } from "@/features/auth/actions";
import { signInSchema } from "@/lib/validation/schemas";
import { AppButton } from "@/components/ui/app-button";
import { InputField } from "@/components/forms/input-field";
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
  email?: string;
  password?: string;
}

export function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const nextParam = searchParams.get("next");
  const inviteParam = searchParams.get("invite");
  const emailParam = searchParams.get("email") ?? "";
  const urlError = searchParams.get("error");

  const [email, setEmail] = React.useState(emailParam);
  const [password, setPassword] = React.useState("");
  const [errors, setErrors] = React.useState<FieldErrors>({});
  const [formError, setFormError] = React.useState<string | null>(urlError);
  const [isPending, startTransition] = React.useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const parsed = signInSchema.safeParse({ email, password });
    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (field === "email" && !nextErrors.email) {
          nextErrors.email = issue.message;
        }
        if (field === "password" && !nextErrors.password) {
          nextErrors.password = issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});

    startTransition(async () => {
      const result = await signInAction({
        email: parsed.data.email,
        password: parsed.data.password,
        next: nextParam,
        inviteCode: inviteParam,
      });

      if (!result.ok) {
        if (result.fieldErrors) {
          setErrors({
            email: result.fieldErrors.email,
            password: result.fieldErrors.password,
          });
        }
        if (result.error) {
          setFormError(result.error);
        }
        return;
      }

      toast.success("Welcome back");
      router.push(result.redirectTo ?? "/dashboard");
      router.refresh();
    });
  }

  const signUpHref = inviteParam
    ? `/sign-up?invite=${encodeURIComponent(inviteParam)}${
        email ? `&email=${encodeURIComponent(email)}` : ""
      }`
    : "/sign-up";

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl">Sign in</CardTitle>
        <CardDescription>
          {inviteParam
            ? "Sign in to accept your partner's workspace invitation."
            : "Enter your email and password to open your shared notebook."}
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit} noValidate>
        <CardContent className="space-y-4">
          {inviteParam ? (
            <InlineMessage tone="info" title="Invitation attached">
              Once you sign in, invitation code{" "}
              <strong className="font-mono font-medium">
                {inviteParam.toUpperCase()}
              </strong>{" "}
              will be linked to your account.
            </InlineMessage>
          ) : null}

          {formError ? (
            <InlineMessage tone="error" title="Could not sign in">
              {formError}
            </InlineMessage>
          ) : null}

          <InputField
            id="signin-email"
            label="Email address"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            disabled={isPending}
            onChange={(event) => setEmail(event.target.value)}
            error={errors.email}
          />

          <InputField
            id="signin-password"
            label="Password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            disabled={isPending}
            onChange={(event) => setPassword(event.target.value)}
            error={errors.password}
          />

          <AppButton
            type="submit"
            fullWidth
            loading={isPending}
            loadingText="Signing in…"
          >
            {inviteParam ? "Sign in & accept invitation" : "Continue to notebook"}
          </AppButton>
        </CardContent>
      </form>

      <CardFooter className="flex flex-col items-start gap-2 border-t border-border pt-4 text-xs text-text-secondary">
        <p>
          Starting a new shared notebook?{" "}
          <Link
            href={signUpHref}
            className="font-medium text-primary underline underline-offset-4 hover:text-primary-hover"
          >
            Create your account
          </Link>
        </p>
        <p>
          Have an invitation code from your partner?{" "}
          <Link
            href="/invite"
            className="font-medium text-text-primary underline underline-offset-4"
          >
            Accept invitation
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
