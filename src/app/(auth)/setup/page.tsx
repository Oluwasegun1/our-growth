import { Suspense } from "react";
import type { Metadata } from "next";
import { getWorkspaceSessionContext } from "@/features/auth/queries";
import { AccountSetupForm } from "@/features/auth/account-setup-form";
import { LoadingState } from "@/components/shared/loading-state";

export const metadata: Metadata = {
  title: "Account setup",
};

async function SetupPageResolver() {
  const ctx = await getWorkspaceSessionContext();

  return (
    <AccountSetupForm
      initialDisplayName={ctx.profile?.display_name ?? ""}
      initialWorkspaceName={ctx.workspace?.name ?? "Our Growth"}
      initialTimezone={ctx.profile?.timezone ?? "Africa/Lagos"}
      userEmail={ctx.email}
    />
  );
}

export default function SetupPage() {
  return (
    <Suspense
      fallback={<LoadingState rows={1} label="Loading account setup" />}
    >
      <SetupPageResolver />
    </Suspense>
  );
}
