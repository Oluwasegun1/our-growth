import { Suspense } from "react";
import type { Metadata } from "next";
import { LoadingState } from "@/components/shared/loading-state";
import { getWorkspaceSessionContext } from "@/features/auth/queries";
import { NotificationsPanel } from "@/features/settings/notifications-panel";

export const metadata: Metadata = {
  title: "Notification settings",
};

async function NotificationSettingsContent() {
  const ctx = await getWorkspaceSessionContext();
  const p = ctx.profile;

  return (
    <NotificationsPanel
      initialPrefs={{
        notifyPartnerJoined: p?.notify_partner_joined ?? true,
        notifySharedGoals: p?.notify_shared_goals ?? true,
        notifySharedActivities: p?.notify_shared_activities ?? true,
        notifySharedFinance: p?.notify_shared_finance ?? true,
        notifyWeeklyReview: p?.notify_weekly_review ?? true,
      }}
    />
  );
}

export default function NotificationSettingsPage() {
  return (
    <Suspense
      fallback={<LoadingState rows={3} label="Loading notification settings" />}
    >
      <NotificationSettingsContent />
    </Suspense>
  );
}
