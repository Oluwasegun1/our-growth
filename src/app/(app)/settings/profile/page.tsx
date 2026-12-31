import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getWorkspaceSessionContext } from "@/features/auth/queries";
import { ProfilePanel } from "@/features/settings/profile-panel";
import { LoadingState } from "@/components/shared/loading-state";

export const metadata: Metadata = {
  title: "Profile settings",
};

async function ProfileSettingsResolver() {
  const ctx = await getWorkspaceSessionContext();

  if (!ctx.isAuthenticated || !ctx.email) {
    redirect("/sign-in?next=/settings/profile");
  }

  if (ctx.needsOnboarding || !ctx.workspace) {
    redirect("/setup");
  }

  return (
    <ProfilePanel
      email={ctx.email}
      initialDisplayName={ctx.profile?.display_name ?? ""}
      initialTimezone={ctx.profile?.timezone ?? "Africa/Lagos"}
      initialWorkspaceName={ctx.workspace.name}
    />
  );
}

export default function ProfileSettingsPage() {
  return (
    <Suspense
      fallback={<LoadingState rows={1} label="Loading profile settings" />}
    >
      <ProfileSettingsResolver />
    </Suspense>
  );
}
