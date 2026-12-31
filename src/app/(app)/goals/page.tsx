import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Compass, Plus } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { SectionHeader } from "@/components/shared/section-header";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingState } from "@/components/shared/loading-state";
import { GoalCard } from "@/components/shared/goal-card";
import { AppButton } from "@/components/ui/app-button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { VisibilityControl } from "@/components/shared/visibility-control";
import { getWorkspaceSessionContext } from "@/features/auth/queries";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  CATEGORY_OPTIONS,
  PROJECT_CATEGORY_OPTIONS,
  labelFor,
} from "@/features/quick-actions/config/options";
import type { GoalDomain, HealthState, ItemStatus, VisibilityScope } from "@/types/domain";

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
  if (!ctx.workspace) {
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
  const [goalsRes, savingsRes, projectsRes] = await Promise.all([
    supabase
      .from("goals")
      .select("*")
      .eq("workspace_id", ctx.workspace.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("savings_goals")
      .select("*")
      .eq("workspace_id", ctx.workspace.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("projects")
      .select("*")
      .eq("workspace_id", ctx.workspace.id)
      .order("created_at", { ascending: false }),
  ]);

  const goals = goalsRes.data ?? [];
  const savings = savingsRes.data ?? [];
  const projects = projectsRes.data ?? [];

  if (goals.length === 0 && savings.length === 0 && projects.length === 0) {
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

  return (
    <div className="space-y-8">
      {goals.length > 0 ? (
        <section className="space-y-4">
          <SectionHeader
            title="Goals"
            badge={<Badge variant="outline">{goals.length}</Badge>}
          />
          <div className="space-y-4">
            {goals.map((goal) => {
              const progress =
                goal.goal_type === "measurable" &&
                goal.target_value &&
                goal.target_value > 0
                  ? Math.min(
                      100,
                      Math.round((goal.current_value / goal.target_value) * 100),
                    )
                  : undefined;

              return (
                <GoalCard
                  key={goal.id}
                  goal={{
                    id: goal.id,
                    title: goal.title,
                    domain: mapGoalDomain(goal.category),
                    summary:
                      goal.description ||
                      goal.desired_outcome ||
                      labelFor(CATEGORY_OPTIONS, goal.category),
                    progress,
                    status: goal.status as ItemStatus,
                    visibility: goal.visibility as VisibilityScope,
                    health: goal.health as HealthState,
                    ownerLabel:
                      goal.ownership === "shared"
                        ? "Shared goal"
                        : "Personal goal",
                    targetLabel: goal.target_date
                      ? `Target: ${goal.target_date}`
                      : goal.goal_type === "measurable" && goal.target_value
                        ? `${goal.current_value} / ${goal.target_value} ${goal.unit ?? ""}`.trim()
                        : "Ongoing practice",
                  }}
                />
              );
            })}
          </div>
        </section>
      ) : null}

      {savings.length > 0 ? (
        <section className="space-y-4">
          <SectionHeader
            title="Savings goals"
            badge={<Badge variant="outline">{savings.length}</Badge>}
            action={
              <AppButton asChild variant="ghost" size="sm">
                <Link href="/new/savings">Add savings goal</Link>
              </AppButton>
            }
          />
          <div className="grid gap-3 sm:grid-cols-2">
            {savings.map((item) => (
              <Card key={item.id}>
                <CardContent className="space-y-2 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="accent">
                      {item.ownership === "shared" ? "Shared" : "Personal"}
                    </Badge>
                    <VisibilityControl
                      value={item.visibility as VisibilityScope}
                      readOnly
                    />
                  </div>
                  <h3 className="font-serif text-base font-medium text-text-primary">
                    {item.name}
                  </h3>
                  <p className="text-sm font-medium tabular-nums text-primary">
                    {item.currency} {Number(item.target_amount).toLocaleString()}
                  </p>
                  {item.target_date ? (
                    <p className="type-caption text-text-muted">
                      Target: {item.target_date}
                    </p>
                  ) : null}
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      ) : null}

      {projects.length > 0 ? (
        <section className="space-y-4">
          <SectionHeader
            title="Shared projects & wedding plans"
            badge={<Badge variant="outline">{projects.length}</Badge>}
            action={
              <AppButton asChild variant="ghost" size="sm">
                <Link href="/new/project">Add project</Link>
              </AppButton>
            }
          />
          <div className="grid gap-3 sm:grid-cols-2">
            {projects.map((proj) => (
              <Card key={proj.id}>
                <CardContent className="space-y-2 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="primary">
                      {proj.kind === "wedding"
                        ? "Wedding plan"
                        : labelFor(PROJECT_CATEGORY_OPTIONS, proj.category)}
                    </Badge>
                    <VisibilityControl
                      value={proj.visibility as VisibilityScope}
                      readOnly
                    />
                  </div>
                  <h3 className="font-serif text-base font-medium text-text-primary">
                    {proj.name}
                  </h3>
                  {proj.description ? (
                    <p className="type-caption text-text-secondary">
                      {proj.description}
                    </p>
                  ) : null}
                  {proj.target_date ? (
                    <p className="type-caption text-text-muted">
                      Target: {proj.target_date}
                    </p>
                  ) : null}
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

export default function GoalsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Long-term direction"
        title="Goals"
        description="Personal and shared milestones across spiritual life, Master's studies, reading, savings, and projects."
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
