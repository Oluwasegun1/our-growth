"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { completeAccountSetupAction } from "@/features/auth/actions";
import {
  accountSetupSchema,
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

interface FieldErrors {
  displayName?: string;
  workspaceName?: string;
  timezone?: string;
}

export interface AccountSetupFormProps {
  initialDisplayName?: string;
  initialWorkspaceName?: string;
  initialTimezone?: string;
  userEmail?: string | null;
}

export function AccountSetupForm({
  initialDisplayName = "",
  initialWorkspaceName = "Our Growth",
  initialTimezone = "Africa/Lagos",
  userEmail = null,
}: AccountSetupFormProps) {
  const router = useRouter();

  const [displayName, setDisplayName] = React.useState(initialDisplayName);
  const [workspaceName, setWorkspaceName] =
    React.useState(initialWorkspaceName);
  const [timezone, setTimezone] = React.useState<string>(initialTimezone);
  const [errors, setErrors] = React.useState<FieldErrors>({});
  const [formError, setFormError] = React.useState<string | null>(null);
  const [isPending, startTransition] = React.useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const parsed = accountSetupSchema.safeParse({
      displayName,
      workspaceName,
      timezone,
    });

    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof FieldErrors;
        if (field && !nextErrors[field]) {
          nextErrors[field] = issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});

    startTransition(async () => {
      const result = await completeAccountSetupAction(parsed.data);
      if (!result.ok) {
        if (result.fieldErrors) {
          setErrors(result.fieldErrors as FieldErrors);
        }
        if (result.error) {
          setFormError(result.error);
        }
        if (result.redirectTo) {
          router.push(result.redirectTo);
        }
        return;
      }

      toast.success("Your shared notebook is ready", {
        description:
          "You can invite your partner anytime from Settings → Account.",
      });
      router.push(result.redirectTo ?? "/dashboard");
      router.refresh();
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl">Complete account setup</CardTitle>
        <CardDescription>
          Set your name, shared notebook title, and local timezone so daily
          check-ins align naturally.
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit} noValidate>
        <CardContent className="space-y-4">
          {formError ? (
            <InlineMessage tone="error" title="Could not finish setup">
              {formError}
            </InlineMessage>
          ) : null}

          {userEmail ? (
            <InputField
              id="setup-email"
              label="Signed-in email"
              value={userEmail}
              readOnly
            />
          ) : null}

          <InputField
            id="setup-display-name"
            label="Your name"
            type="text"
            placeholder="e.g. Ada"
            value={displayName}
            disabled={isPending}
            onChange={(event) => setDisplayName(event.target.value)}
            error={errors.displayName}
          />

          <InputField
            id="setup-workspace-name"
            label="Shared notebook name"
            type="text"
            placeholder="e.g. Ada & Tobi"
            value={workspaceName}
            disabled={isPending}
            onChange={(event) => setWorkspaceName(event.target.value)}
            helpText="Both partners see this title at the top of your shared workspace."
            error={errors.workspaceName}
          />

          <SelectField
            id="setup-timezone"
            label="Timezone"
            value={timezone}
            disabled={isPending}
            onValueChange={setTimezone}
            options={TIMEZONE_OPTIONS.map((tz) => ({ value: tz, label: tz }))}
            error={errors.timezone}
          />

          <AppButton
            type="submit"
            fullWidth
            loading={isPending}
            loadingText="Setting up notebook…"
          >
            Finish setup &amp; open notebook
          </AppButton>
        </CardContent>
      </form>

      <CardFooter className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4 text-xs text-text-secondary">
        <p>
          Joining an existing partner notebook instead?{" "}
          <Link
            href="/invite"
            className="font-medium text-primary underline underline-offset-4"
          >
            Enter invitation code
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
