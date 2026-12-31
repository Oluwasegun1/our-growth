import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getPublicEnv } from "@/lib/env";
import { getWorkspaceSessionContext } from "@/features/auth/queries";
import { AccountPanel } from "@/features/settings/account-panel";
import { LoadingState } from "@/components/shared/loading-state";

export const metadata: Metadata = {
  title: "Account settings",
};

async function AccountSettingsResolver() {
  const ctx = await getWorkspaceSessionContext();

  if (!ctx.isAuthenticated || !ctx.email) {
    redirect("/sign-in?next=/settings/account");
  }

  if (ctx.needsOnboarding || !ctx.workspace) {
    redirect("/setup");
  }

  const { NEXT_PUBLIC_APP_URL } = getPublicEnv();

  return (
    <AccountPanel
      userEmail={ctx.email}
      workspaceName={ctx.workspace.name}
      maxMembers={ctx.workspace.max_members}
      members={ctx.members}
      invitations={ctx.invitations}
      appUrl={NEXT_PUBLIC_APP_URL}
      renderedAtMs={ctx.fetchedAtMs}
    />
  );
}

export default function AccountSettingsPage() {
  return (
    <Suspense
      fallback={<LoadingState rows={2} label="Loading account settings" />}
    >
      <AccountSettingsResolver />
    </Suspense>
  );
}
