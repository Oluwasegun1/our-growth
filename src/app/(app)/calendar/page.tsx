import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, CheckCircle2, Plus } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingState } from "@/components/shared/loading-state";
import { AppButton } from "@/components/ui/app-button";
import { getWorkspaceSessionContext } from "@/features/auth/queries";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  CalendarActivitiesClient,
  type CalendarActivityItemView,
  type CalendarCommitmentRecordView,
} from "@/features/activities/components/CalendarActivitiesClient";
import type { GoalDomain, VisibilityScope } from "@/types/domain";

export const metadata: Metadata = {
  title: "Calendar",
};

function getTodayIsoInTimezone(timeZone: string, nowMs: number): string {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(new Date(nowMs));
    const y = parts.find((p) => p.type === "year")?.value;
    const m = parts.find((p) => p.type === "month")?.value;
    const d = parts.find((p) => p.type === "day")?.value;
    if (y && m && d) return `${y}-${m}-${d}`;
  } catch {
    // Fallback to UTC
  }
  return new Date(nowMs).toISOString().slice(0, 10);
}

function mapCommitmentDomain(category: string): GoalDomain {
  switch (category) {
    case "spiritual":
      return "Spiritual";
    case "academic":
      return "Academic";
    case "reading_learning":
      return "Reading";
    case "relationship":
      return "Relationship";
    case "career":
      return "Career";
    default:
      return "Habits";
  }
}

async function CalendarListContent() {
  const ctx = await getWorkspaceSessionContext();
  if (!ctx.workspace || !ctx.userId) {
    return (
      <EmptyState
        icon={<CalendarDays />}
        title="No active workspace yet"
        description="Complete setup to start scheduling personal and shared commitments and activities."
        action={
          <AppButton asChild variant="outline">
            <Link href="/setup">Complete setup</Link>
          </AppButton>
        }
      />
    );
  }

  const timezone = ctx.profile?.timezone || "Africa/Lagos";
  const todayIso = getTodayIsoInTimezone(timezone, ctx.fetchedAtMs);

  const supabase = await createServerSupabaseClient();
  const [activitiesRes, commitmentsRes, goalsRes, projectsRes] =
    await Promise.all([
      supabase
        .from("activities")
        .select("*")
        .eq("workspace_id", ctx.workspace.id)
        .neq("status", "cancelled")
        .order("activity_date", { ascending: true })
        .order("start_time", { ascending: true }),
      supabase
        .from("commitments")
        .select("*")
        .eq("workspace_id", ctx.workspace.id)
        .order("scheduled_time", { ascending: true, nullsFirst: false })
        .order("created_at", { ascending: true }),
      supabase
        .from("goals")
        .select("id, title")
        .eq("workspace_id", ctx.workspace.id),
      supabase
        .from("projects")
        .select("id, name")
        .eq("workspace_id", ctx.workspace.id),
    ]);

  const activityRows = activitiesRes.data ?? [];
  const commitmentRows = commitmentsRes.data ?? [];

  if (activityRows.length === 0 && commitmentRows.length === 0) {
    return (
      <EmptyState
        icon={<CalendarDays />}
        title="Nothing scheduled yet"
        description="Add a daily, weekly, or monthly commitment, or schedule a study block, walk, prayer meeting, or book talk."
        action={
          <div className="flex flex-wrap items-center justify-center gap-2">
            <AppButton asChild size="sm" leftIcon={<CheckCircle2 />}>
              <Link href="/new/commitment">Add commitment</Link>
            </AppButton>
            <AppButton asChild size="sm" variant="outline" leftIcon={<Plus />}>
              <Link href="/new/activity">Schedule activity</Link>
            </AppButton>
          </div>
        }
      />
    );
  }

  const goalById = new Map((goalsRes.data ?? []).map((g) => [g.id, g.title]));
  const projById = new Map((projectsRes.data ?? []).map((p) => [p.id, p.name]));

  const activities: CalendarActivityItemView[] = activityRows.map((a) => ({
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
    recurrence: a.recurrence,
    goalTitle: a.goal_id ? (goalById.get(a.goal_id) ?? null) : null,
    projectName: a.project_id ? (projById.get(a.project_id) ?? null) : null,
  }));

  const commitments: CalendarCommitmentRecordView[] = commitmentRows.map(
    (c) => ({
      id: c.id,
      title: c.title,
      description: c.description,
      domain: mapCommitmentDomain(c.category),
      scheduledDate: c.scheduled_date,
      scheduledTime: c.scheduled_time,
      status: c.status,
      visibility: c.visibility as VisibilityScope,
      createdBy: c.created_by,
      responsibleMode: c.responsible_mode,
      responsibleUserId: c.responsible_user_id,
      recurrence: c.recurrence,
      goalTitle: c.goal_id ? (goalById.get(c.goal_id) ?? null) : null,
    }),
  );

  return (
    <CalendarActivitiesClient
      currentUserId={ctx.userId}
      todayIso={todayIso}
      members={ctx.members.map((m) => ({
        userId: m.userId,
        displayName: m.displayName,
        initials: m.initials,
        avatarUrl: m.avatarUrl,
        isCurrentUser: m.isCurrentUser,
      }))}
      activities={activities}
      commitments={commitments}
    />
  );
}

export default function CalendarPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Shared rhythm"
        title="Calendar"
        description="Daily, weekly, and monthly commitments alongside scheduled study blocks, prayer times, and shared plans."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <AppButton
              asChild
              size="sm"
              variant="outline"
              leftIcon={<CheckCircle2 />}
            >
              <Link href="/new/commitment">Add commitment</Link>
            </AppButton>
            <AppButton asChild size="sm" leftIcon={<Plus />}>
              <Link href="/new/activity">Schedule activity</Link>
            </AppButton>
          </div>
        }
      />
      <Suspense fallback={<LoadingState rows={3} label="Loading calendar" />}>
        <CalendarListContent />
      </Suspense>
    </div>
  );
}
