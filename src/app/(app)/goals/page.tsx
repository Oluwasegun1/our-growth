import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Compass, Plus } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingState } from "@/components/shared/loading-state";
import { AppButton } from "@/components/ui/app-button";
import { getWorkspaceSessionContext } from "@/features/auth/queries";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  CATEGORY_OPTIONS,
  labelFor,
} from "@/features/quick-actions/config/options";
import {
  GoalsCollaborationList,
  type GoalCollaborationItemView,
  type GoalMemberView,
  type GoalMilestoneItemView,
} from "@/features/goals/components/GoalsCollaborationList";
import type {
  GoalDomain,
  HealthState,
  ItemStatus,
  VisibilityScope,
} from "@/types/domain";

export const metadata: Metadata = {
  title: "Goals",
};

function mapGoalDomain(category: string): GoalDomain {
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

async function GoalsListContent() {
  const ctx = await getWorkspaceSessionContext();
  if (!ctx.workspace || !ctx.userId) {
    return (
      <EmptyState
        icon={<Compass />}
        title="No active workspace yet"
        description="Complete setup to start creating personal and shared goals."
        action={
          <AppButton asChild variant="outline">
            <Link href="/setup">Complete setup</Link>
          </AppButton>
        }
      />
    );
  }

  const supabase = await createServerSupabaseClient();
  const [goalsRes, milestonesRes, savingsRes, projectsRes] = await Promise.all([
    supabase
      .from("goals")
      .select("*")
      .eq("workspace_id", ctx.workspace.id)
      .neq("status", "cancelled")
      .order("created_at", { ascending: false }),
    supabase
      .from("goal_milestones")
      .select("*")
      .order("position", { ascending: true })
      .order("created_at", { ascending: true }),
    supabase
      .from("savings_goals")
      .select("id", { count: "exact", head: true })
      .eq("workspace_id", ctx.workspace.id)
      .neq("status", "cancelled"),
    supabase
      .from("projects")
      .select("id", { count: "exact", head: true })
      .eq("workspace_id", ctx.workspace.id)
      .neq("status", "cancelled"),
  ]);

  const goalRows = goalsRes.data ?? [];
  const projectsCount = projectsRes.count ?? 0;
  const savingsCount = savingsRes.count ?? 0;

  if (goalRows.length === 0 && projectsCount === 0 && savingsCount === 0) {
    return (
      <EmptyState
        icon={<Compass />}
        title="No goals or shared plans yet"
        description="Create your first personal or shared goal, savings target, or project to begin building intentionally."
        action={
          <AppButton asChild leftIcon={<Plus />}>
            <Link href="/new/goal">Create first goal</Link>
          </AppButton>
        }
      />
    );
  }

  const milestonesByGoal = new Map<string, GoalMilestoneItemView[]>();
  for (const ms of milestonesRes.data ?? []) {
    const arr = milestonesByGoal.get(ms.goal_id) ?? [];
    arr.push({
      id: ms.id,
      title: ms.title,
      completed: ms.completed,
      targetDate: ms.due_date,
      responsibleMode: ms.responsible_mode,
      responsibleUserId: ms.responsible_user_id,
    });
    milestonesByGoal.set(ms.goal_id, arr);
  }

  const members: GoalMemberView[] = ctx.members.map((m) => ({
    userId: m.userId,
    displayName: m.displayName,
    initials: m.initials,
    avatarUrl: m.avatarUrl,
    isCurrentUser: m.isCurrentUser,
  }));
  const partner = members.find((m) => !m.isCurrentUser) ?? null;

  const goals: GoalCollaborationItemView[] = goalRows.map((goal) => {
    const milestones = milestonesByGoal.get(goal.id) ?? [];
    const measurableProgress =
      goal.goal_type === "measurable" &&
      goal.target_value &&
      goal.target_value > 0
        ? Math.min(
            100,
            Math.round((goal.current_value / goal.target_value) * 100),
          )
        : undefined;

    const isShared =
      goal.ownership === "shared" || goal.visibility === "shared";

    return {
      id: goal.id,
      title: goal.title,
      domain: mapGoalDomain(goal.category),
      summary:
        goal.description ||
        goal.desired_outcome ||
        labelFor(CATEGORY_OPTIONS, goal.category),
      progress: measurableProgress,
      status: goal.status as ItemStatus,
      visibility: goal.visibility as VisibilityScope,
      health: goal.health as HealthState,
      ownership: goal.ownership === "shared" ? "shared" : "personal",
      ownerLabel: isShared
        ? partner
          ? `Shared · You & ${partner.displayName}`
          : "Shared goal"
        : "Personal goal",
      targetLabel: goal.target_date
        ? `Target: ${goal.target_date}`
        : goal.goal_type === "measurable" && goal.target_value
          ? `${goal.current_value} / ${goal.target_value} ${goal.unit ?? ""}`.trim()
          : "Ongoing practice",
      createdBy: goal.created_by,
      participantIds: goal.participant_ids ?? [],
      milestones,
    };
  });

  return (
    <GoalsCollaborationList
      currentUserId={ctx.userId}
      members={members}
      partner={partner}
      goals={goals}
      projectsCount={projectsCount}
      savingsCount={savingsCount}
    />
  );
}

export default function GoalsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Long-term direction"
        title="Goals"
        description="Personal and shared milestones across spiritual life, Master's studies, reading, and shared growth."
        actions={
          <AppButton asChild size="sm" leftIcon={<Plus />}>
            <Link href="/new/goal">New goal</Link>
          </AppButton>
        }
      />
      <Suspense fallback={<LoadingState rows={3} label="Loading goals" />}>
        <GoalsListContent />
      </Suspense>
    </div>
  );
}
