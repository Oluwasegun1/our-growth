import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { LoadingState } from "@/components/shared/loading-state";
import { getWorkspaceSessionContext } from "@/features/auth/queries";
import { PeopleWorkspaceClient } from "@/features/people/components/PeopleWorkspaceClient";

export const metadata: Metadata = {
  title: "People & workspace",
};

async function PeoplePageContent() {
  const ctx = await getWorkspaceSessionContext();

  if (!ctx.isAuthenticated || !ctx.userId) {
    redirect("/sign-in?next=/people");
  }

  if (ctx.needsOnboarding || !ctx.workspace) {
    redirect("/setup");
  }

  return (
    <PeopleWorkspaceClient
      currentUserId={ctx.userId}
      currentDisplayName={ctx.profile?.display_name ?? ""}
      currentTimezone={ctx.profile?.timezone ?? "Africa/Lagos"}
      workspaceId={ctx.workspace.id}
      workspaceName={ctx.workspace.name}
      workspaceStatus={ctx.workspace.status}
      workspaceCreatedAt={ctx.workspace.created_at}
      maxMembers={ctx.workspace.max_members}
      members={ctx.members}
      invitations={ctx.invitations}
      activityEvents={ctx.activityEvents}
      partnerCountsOnly={ctx.partnerCountsOnly}
      renderedAtMs={ctx.fetchedAtMs}
    />
  );
}

export default function PeoplePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Shared notebook circle"
        title="People & workspace"
        description="Manage your shared partnership, invitations, privacy boundaries, and shared collaboration history."
      />
      <Suspense
        fallback={<LoadingState rows={3} label="Loading workspace members" />}
      >
        <PeoplePageContent />
      </Suspense>
    </div>
  );
}
