import { Suspense } from "react";
import type { Metadata } from "next";
import { LoadingState } from "@/components/shared/loading-state";
import { getWorkspaceSessionContext } from "@/features/auth/queries";
import { PrivacyPanel } from "@/features/settings/privacy-panel";
import type { VisibilityScope } from "@/types/domain";

export const metadata: Metadata = {
  title: "Privacy settings",
};

async function PrivacySettingsContent() {
  const ctx = await getWorkspaceSessionContext();
  const initialScope: VisibilityScope =
    ctx.profile?.default_visibility === "shared" ||
    ctx.profile?.default_visibility === "counts_only"
      ? ctx.profile.default_visibility
      : "private";

  return (
    <PrivacyPanel
      initialDefaultVisibility={initialScope}
      partnerName={ctx.partner?.displayName ?? null}
    />
  );
}

export default function PrivacySettingsPage() {
  return (
    <Suspense fallback={<LoadingState rows={2} label="Loading privacy settings" />}>
      <PrivacySettingsContent />
    </Suspense>
  );
}
