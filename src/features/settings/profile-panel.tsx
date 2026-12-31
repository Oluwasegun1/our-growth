"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { updateProfileSettingsAction } from "@/features/auth/actions";
import { TIMEZONE_OPTIONS } from "@/lib/validation/schemas";
import { AppButton } from "@/components/ui/app-button";
import { Avatar, getInitials } from "@/components/ui/avatar";
import { InputField } from "@/components/forms/input-field";
import { SelectField } from "@/components/forms/select-field";
import { InlineMessage } from "@/components/feedback/inline-message";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export interface ProfilePanelProps {
  email: string;
  initialDisplayName: string;
  initialTimezone: string;
  initialWorkspaceName: string;
}

export function ProfilePanel({
  email,
  initialDisplayName,
  initialTimezone,
  initialWorkspaceName,
}: ProfilePanelProps) {
  const router = useRouter();

  const [displayName, setDisplayName] = React.useState(initialDisplayName);
  const [timezone, setTimezone] = React.useState(initialTimezone);
  const [workspaceName, setWorkspaceName] =
    React.useState(initialWorkspaceName);
  const [fieldErrors, setFieldErrors] = React.useState<{
    displayName?: string;
    timezone?: string;
    workspaceName?: string;
  }>({});
  const [formError, setFormError] = React.useState<string | null>(null);
  const [isPending, startTransition] = React.useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldErrors({});
    setFormError(null);

    startTransition(async () => {
      const result = await updateProfileSettingsAction({
        displayName,
        timezone,
        workspaceName,
      });

      if (!result.ok) {
        if (result.fieldErrors) {
          setFieldErrors(result.fieldErrors);
        }
        if (result.error) {
          setFormError(result.error);
        }
        return;
      }

      toast.success("Profile updated");
      router.refresh();
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile</CardTitle>
        <CardDescription>
          Your personal display details inside your shared Our Growth workspace.
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit} noValidate>
        <CardContent className="space-y-5">
          {formError ? (
            <InlineMessage tone="error" title="Could not save profile">
              {formError}
            </InlineMessage>
          ) : null}

          <div className="flex items-center gap-4 rounded-lg border border-border bg-background p-4">
            <Avatar
              name={displayName || email}
              initials={getInitials(displayName || email)}
              size="lg"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-text-primary">
                {displayName || email}
              </p>
              <p className="truncate text-xs text-text-secondary">
                Shared notebook: {workspaceName} · Timezone: {timezone}
              </p>
            </div>
          </div>

          <InputField
            id="profile-email"
            label="Account email"
            value={email}
            readOnly
          />

          <InputField
            id="profile-display-name"
            label="Display name"
            value={displayName}
            disabled={isPending}
            onChange={(e) => setDisplayName(e.target.value)}
            error={fieldErrors.displayName}
          />

          <InputField
            id="profile-workspace-name"
            label="Shared notebook title"
            value={workspaceName}
            disabled={isPending}
            onChange={(e) => setWorkspaceName(e.target.value)}
            error={fieldErrors.workspaceName}
          />

          <SelectField
            id="profile-timezone"
            label="Timezone"
            value={timezone}
            disabled={isPending}
            onValueChange={setTimezone}
            options={TIMEZONE_OPTIONS.map((tz) => ({ value: tz, label: tz }))}
            error={fieldErrors.timezone}
          />

          <AppButton
            type="submit"
            loading={isPending}
            loadingText="Saving changes…"
          >
            Save profile
          </AppButton>
        </CardContent>
      </form>
    </Card>
  );
}
