"use client";

import * as React from "react";
import { toast } from "sonner";
import { AppButton } from "@/components/ui/app-button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { updateNotificationPreferencesAction } from "@/features/people/actions";

export interface NotificationPrefsState {
  notifyPartnerJoined: boolean;
  notifySharedGoals: boolean;
  notifySharedActivities: boolean;
  notifySharedFinance: boolean;
  notifyWeeklyReview: boolean;
}

const PREF_ITEMS: readonly {
  key: keyof NotificationPrefsState;
  title: string;
  description: string;
}[] = [
  {
    key: "notifyPartnerJoined",
    title: "Workspace membership & invitations",
    description:
      "When your invited partner accepts an invitation and joins your shared workspace.",
  },
  {
    key: "notifySharedGoals",
    title: "Shared goals & milestones",
    description:
      "Important updates when a shared goal is created or a milestone is completed.",
  },
  {
    key: "notifySharedActivities",
    title: "Shared activities & calendar changes",
    description:
      "When a shared activity assigned to you or both of you is scheduled or rescheduled.",
  },
  {
    key: "notifySharedFinance",
    title: "Shared savings & ledger confirmations",
    description:
      "When a contribution, withdrawal, or confirmation is recorded on a shared savings fund.",
  },
  {
    key: "notifyWeeklyReview",
    title: "Calm weekly review reminder",
    description:
      "A gentle weekly prompt for personal and shared reflection without streak pressure.",
  },
];

export function NotificationsPanel({
  initialPrefs,
}: {
  initialPrefs: NotificationPrefsState;
}) {
  const [prefs, setPrefs] = React.useState<NotificationPrefsState>(initialPrefs);
  const [saving, setSaving] = React.useState(false);

  function toggleKey(key: keyof NotificationPrefsState) {
    setPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const res = await updateNotificationPreferencesAction(prefs);
    setSaving(false);
    if (!res.ok) {
      toast.error(res.error ?? "Could not save notification preferences.");
      return;
    }
    toast.success("Notification preferences saved");
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Collaboration &amp; reminder preferences</CardTitle>
        <CardDescription>
          Control which shared workspace actions notify you. Private entries
          never generate partner notifications.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="divide-y divide-border rounded-lg border border-border">
            {PREF_ITEMS.map((item) => {
              const checked = prefs[item.key];
              const inputId = `pref-${item.key}`;
              return (
                <label
                  key={item.key}
                  htmlFor={inputId}
                  className="flex cursor-pointer items-start justify-between gap-4 p-4 transition-colors hover:bg-surface-subtle/40"
                >
                  <div className="space-y-0.5">
                    <p className="text-sm font-medium text-text-primary">
                      {item.title}
                    </p>
                    <p className="text-xs leading-relaxed text-text-secondary">
                      {item.description}
                    </p>
                  </div>
                  <input
                    id={inputId}
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleKey(item.key)}
                    className="mt-1 size-4.5 shrink-0 accent-primary cursor-pointer"
                  />
                </label>
              );
            })}
          </div>

          <div className="flex justify-end">
            <AppButton type="submit" size="sm" loading={saving}>
              Save preferences
            </AppButton>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
