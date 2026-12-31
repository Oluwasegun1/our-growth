import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingState } from "@/components/shared/loading-state";
import { AppButton } from "@/components/ui/app-button";
import { getWorkspaceSessionContext } from "@/features/auth/queries";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  CalendarActivitiesClient,
  type CalendarActivityItemView,
} from "@/features/activities/components/CalendarActivitiesClient";
import type { VisibilityScope } from "@/types/domain";

export const metadata: Metadata = {
  title: "Calendar",
};

async function CalendarListContent() {
  const ctx = await getWorkspaceSessionContext();
  if (!ctx.workspace || !ctx.userId) {
    return (
      <EmptyState
        icon={<CalendarDays />}
        title="No active workspace yet"
        description="Complete setup to start scheduling personal and shared activities."
        action={
          <AppButton asChild variant="outline">
            <Link href="/setup">Complete setup</Link>
          </AppButton>
        }
      />
    );
  }

  const supabase = await createServerSupabaseClient();
  const [activitiesRes, goalsRes, projectsRes] = await Promise.all([
    supabase
      .from("activities")
      .select("*")
      .eq("workspace_id", ctx.workspace.id)
      .neq("status", "cancelled")
      .order("activity_date", { ascending: true })
      .order("start_time", { ascending: true }),
    supabase
      .from("goals")
      .select("id, title")
      .eq("workspace_id", ctx.workspace.id),
    supabase
      .from("projects")
      .select("id, name")
      .eq("workspace_id", ctx.workspace.id),
  ]);

  const rows = activitiesRes.data ?? [];
  if (rows.length === 0) {
    return (
      <EmptyState
        icon={<CalendarDays />}
        title="Nothing scheduled yet"
        description="Use Quick Actions (the Add button) to schedule a personal or shared study block, walk, prayer meeting, or book talk."
        action={
          <AppButton asChild variant="outline">
            <Link href="/dashboard">Return to Today</Link>
          </AppButton>
        }
      />
    );
  }

  const goalById = new Map((goalsRes.data ?? []).map((g) => [g.id, g.title]));
  const projById = new Map((projectsRes.data ?? []).map((p) => [p.id, p.name]));

  const items: CalendarActivityItemView[] = rows.map((a) => ({
    id: a.id,
    title: a.title,
    description: a.description,
    notes: a.notes,
    activityType: a.activity_type,
    activityDate: a.activity_date,
    startTime: a.start_time,
    endTime: a.end_time,
    location: a.location,
    status: a.status,
    visibility: a.visibility as VisibilityScope,
    createdBy: a.created_by,
    participantIds: a.participant_ids ?? [],
    responsibleMode: a.responsible_mode,
    responsibleUserId: a.responsible_user_id,
    goalTitle: a.goal_id ? (goalById.get(a.goal_id) ?? null) : null,
    projectName: a.project_id ? (projById.get(a.project_id) ?? null) : null,
  }));

  return (
    <CalendarActivitiesClient
      currentUserId={ctx.userId}
      members={ctx.members.map((m) => ({
        userId: m.userId,
        displayName: m.displayName,
        initials: m.initials,
        avatarUrl: m.avatarUrl,
        isCurrentUser: m.isCurrentUser,
      }))}
      activities={items}
    />
  );
}

export default function CalendarPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Shared rhythm"
        title="Calendar"
        description="Personal and shared study blocks, walks, reading discussions, and quiet time with clear responsibilities."
      />
      <Suspense fallback={<LoadingState rows={3} label="Loading activities" />}>
        <CalendarListContent />
      </Suspense>
    </div>
  );
}
