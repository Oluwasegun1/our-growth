import { Suspense } from "react";
import type { Metadata } from "next";
import { verifyInvitationPreviewAction } from "@/features/auth/actions";
import { getWorkspaceSessionContext } from "@/features/auth/queries";
import { AcceptInvitationForm } from "@/features/auth/accept-invitation-form";
import { LoadingState } from "@/components/shared/loading-state";

export const metadata: Metadata = {
  title: "Accept invitation",
};

interface InvitePageProps {
  searchParams: Promise<{
    code?: string;
    email?: string;
  }>;
}

async function InvitePageResolver({
  searchParams,
}: {
  searchParams: InvitePageProps["searchParams"];
}) {
  const [params, sessionContext] = await Promise.all([
    searchParams,
    getWorkspaceSessionContext(),
  ]);

  const initialCode = params.code?.trim().toUpperCase() ?? "";
  const initialEmail =
    params.email?.trim().toLowerCase() ?? sessionContext.email ?? "";

  let initialPreview = null;
  let initialVerifyError: string | null = null;

  if (initialCode && initialEmail) {
    const verification = await verifyInvitationPreviewAction({
      inviteCode: initialCode,
      email: initialEmail,
    });
    if (verification.ok && verification.data) {
      initialPreview = verification.data;
    } else if (verification.error) {
      initialVerifyError = verification.error;
    }
  }

  return (
    <AcceptInvitationForm
      initialCode={initialCode}
      initialEmail={initialEmail}
      initialPreview={initialPreview}
      initialVerifyError={initialVerifyError}
      currentUserEmail={sessionContext.email}
      currentDisplayName={sessionContext.profile?.display_name ?? null}
      currentTimezone={sessionContext.profile?.timezone ?? null}
    />
  );
}

export default function InvitePage({ searchParams }: InvitePageProps) {
  return (
    <Suspense
      fallback={<LoadingState rows={1} label="Loading invitation details" />}
    >
      <InvitePageResolver searchParams={searchParams} />
    </Suspense>
  );
}
