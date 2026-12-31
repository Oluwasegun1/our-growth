import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getWorkspaceSessionContext } from "@/features/auth/queries";
import { AppShell } from "@/components/layout/app-shell";

async function AuthenticatedAppShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await getWorkspaceSessionContext();

  if (ctx.isAuthenticated && ctx.needsOnboarding) {
    redirect("/setup");
  }

  const workspaceFooter = ctx.workspace
    ? {
        title: ctx.workspace.name,
        subtitle:
          ctx.members.length >= ctx.workspace.max_members
            ? ctx.members.map((m) => m.displayName).join(" & ")
            : `${ctx.members[0]?.displayName ?? "You"} · Invite partner`,
        members: ctx.members.map((m) => ({
          id: m.userId,
          name: m.displayName,
          initials: m.initials,
          avatarUrl: m.avatarUrl,
        })),
      }
    : undefined;

  return <AppShell workspaceFooter={workspaceFooter}>{children}</AppShell>;
}

export default function AppGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<AppShell>{children}</AppShell>}>
      <AuthenticatedAppShell>{children}</AuthenticatedAppShell>
    </Suspense>
  );
}
