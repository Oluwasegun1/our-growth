import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { FolderKanban } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingState } from "@/components/shared/loading-state";
import { AppButton } from "@/components/ui/app-button";
import { getWorkspaceSessionContext } from "@/features/auth/queries";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  PlansClient,
  type PlanMemberView,
  type ProjectPlanView,
  type SavingsGoalPlanView,
  type SavingsTransactionView,
} from "@/features/people/components/PlansClient";
import type { VisibilityScope } from "@/types/domain";

export const metadata: Metadata = {
  title: "Plans & Savings",
};

async function PlansLiveContent() {
  const ctx = await getWorkspaceSessionContext();
  if (!ctx.workspace || !ctx.userId) {
    return (
      <EmptyState
        icon={<FolderKanban />}
        title="No active workspace yet"
        description="Complete setup to start planning shared projects, wedding preparations, and savings goals."
        action={
          <AppButton asChild variant="outline">
            <Link href="/setup">Complete setup</Link>
          </AppButton>
        }
      />
    );
  }

  const supabase = await createServerSupabaseClient();
  const workspaceId = ctx.workspace.id;

  const [
    projectsRes,
    projectItemsRes,
    projectGoalsRes,
    savingsRes,
    savingsTxRes,
    goalsLookupRes,
  ] = await Promise.all([
    supabase
      .from("projects")
      .select("*")
      .eq("workspace_id", workspaceId)
      .neq("status", "cancelled")
      .order("created_at", { ascending: false }),
    supabase
      .from("project_items")
      .select("*")
      .eq("workspace_id", workspaceId)
      .order("position", { ascending: true })
      .order("created_at", { ascending: true }),
    supabase.from("project_goals").select("*"),
    supabase
      .from("savings_goals")
      .select("*")
      .eq("workspace_id", workspaceId)
      .neq("status", "cancelled")
      .order("created_at", { ascending: false }),
    supabase
      .from("savings_transactions")
      .select("*")
      .eq("workspace_id", workspaceId)
      .order("transaction_date", { ascending: false })
      .order("created_at", { ascending: false }),
    supabase
      .from("goals")
      .select("id, title")
      .eq("workspace_id", workspaceId),
  ]);

  const members: PlanMemberView[] = ctx.members.map((m) => ({
    userId: m.userId,
    displayName: m.displayName,
    initials: m.initials,
    avatarUrl: m.avatarUrl,
    isCurrentUser: m.isCurrentUser,
  }));
  const memberById = new Map(members.map((m) => [m.userId, m]));
  const goalTitleById = new Map(
    (goalsLookupRes.data ?? []).map((g) => [g.id, g.title]),
  );

  const projectRows = projectsRes.data ?? [];
  const projectNameById = new Map(projectRows.map((p) => [p.id, p.name]));
  const savingsRows = savingsRes.data ?? [];

  const itemsByProject = new Map<string, typeof projectItemsRes.data>();
  for (const item of projectItemsRes.data ?? []) {
    const arr = itemsByProject.get(item.project_id) ?? [];
    arr.push(item);
    itemsByProject.set(item.project_id, arr);
  }

  const goalIdsByProject = new Map<string, string[]>();
  for (const link of projectGoalsRes.data ?? []) {
    const arr = goalIdsByProject.get(link.project_id) ?? [];
    arr.push(link.goal_id);
    goalIdsByProject.set(link.project_id, arr);
  }

  const projects: ProjectPlanView[] = projectRows.map((p) => {
    const rawDetails =
      p.kind === "wedding" &&
      p.details &&
      typeof p.details === "object" &&
      !Array.isArray(p.details)
        ? (p.details as Record<string, unknown>)
        : null;
    const linkedGoals = (goalIdsByProject.get(p.id) ?? [])
      .map((gid) => goalTitleById.get(gid))
      .filter((v): v is string => Boolean(v));
    const linkedSavings = savingsRows
      .filter((s) => s.project_id === p.id)
      .map((s) => s.name);

    return {
      id: p.id,
      name: p.name,
      description: p.description,
      notes: p.notes,
      kind: p.kind,
      category: p.category,
      status: p.status,
      visibility: p.visibility as VisibilityScope,
      createdBy: p.created_by,
      startDate: p.start_date,
      targetDate: p.target_date,
      participantIds: p.participant_ids ?? [],
      linkedGoalTitles: linkedGoals,
      linkedSavingsNames: linkedSavings,
      weddingDetails: rawDetails
        ? {
            weddingType:
              typeof rawDetails.wedding_type === "string"
                ? rawDetails.wedding_type
                : "Wedding",
            weddingDate: p.target_date,
            estimatedBudget:
              typeof rawDetails.estimated_budget === "number"
                ? rawDetails.estimated_budget
                : null,
            currency:
              typeof rawDetails.currency === "string"
                ? rawDetails.currency
                : "NGN",
            location:
              typeof rawDetails.location === "string"
                ? rawDetails.location
                : null,
            expectedGuests:
              typeof rawDetails.expected_guests === "number"
                ? rawDetails.expected_guests
                : null,
          }
        : null,
      items: (itemsByProject.get(p.id) ?? []).map((item) => ({
        id: item.id,
        kind: item.kind === "milestone" ? "milestone" : "task",
        title: item.title,
        completed: item.completed,
        dueDate: item.due_date,
        responsibleMode: item.responsible_mode,
        responsibleUserId: item.responsible_user_id,
      })),
    };
  });

  const txByGoal = new Map<string, SavingsTransactionView[]>();
  for (const tx of savingsTxRes.data ?? []) {
    const contributor = memberById.get(tx.contributor_id);
    const entry: SavingsTransactionView = {
      id: tx.id,
      entryType: tx.entry_type as "contribution" | "withdrawal" | "adjustment",
      amount: Number(tx.amount),
      transactionDate: tx.transaction_date,
      reference: tx.reference,
      description: tx.description,
      confirmationStatus:
        tx.confirmation_status === "confirmed" ? "confirmed" : "pending",
      contributorId: tx.contributor_id,
      contributorName: contributor
        ? contributor.isCurrentUser
          ? `${contributor.displayName} (You)`
          : contributor.displayName
        : "Member",
      contributorInitials: contributor?.initials ?? "OG",
      recordedById: tx.recorded_by,
    };
    const arr = txByGoal.get(tx.savings_goal_id) ?? [];
    arr.push(entry);
    txByGoal.set(tx.savings_goal_id, arr);
  }

  const savingsGoals: SavingsGoalPlanView[] = savingsRows.map((s) => {
    const txs = txByGoal.get(s.id) ?? [];
    let confirmedNetTotal = 0;
    let pendingContributionsTotal = 0;

    for (const tx of txs) {
      if (tx.confirmationStatus === "confirmed") {
        if (tx.entryType === "withdrawal") {
          confirmedNetTotal -= tx.amount;
        } else {
          confirmedNetTotal += tx.amount;
        }
      } else if (tx.entryType !== "withdrawal") {
        pendingContributionsTotal += tx.amount;
      }
    }

    return {
      id: s.id,
      name: s.name,
      description: s.description,
      currency: s.currency,
      targetAmount: Number(s.target_amount),
      targetDate: s.target_date,
      ownership: s.ownership === "shared" ? "shared" : "personal",
      visibility: s.visibility as VisibilityScope,
      contributionArrangement: s.contribution_arrangement,
      createdBy: s.created_by,
      projectName: s.project_id ? (projectNameById.get(s.project_id) ?? null) : null,
      participantIds: s.participant_ids ?? [],
      confirmedNetTotal: Math.max(0, confirmedNetTotal),
      pendingContributionsTotal,
      transactions: txs,
    };
  });

  const todayIso = ctx.fetchedAtMs
    ? new Date(ctx.fetchedAtMs).toISOString().slice(0, 10)
    : "2026-12-31";

  return (
    <PlansClient
      currentUserId={ctx.userId}
      todayIso={todayIso}
      members={members}
      partner={members.find((m) => !m.isCurrentUser) ?? null}
      projects={projects}
      savingsGoals={savingsGoals}
    />
  );
}

export default function PlansPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Shared undertakings & stewardship"
        title="Plans & Savings"
        description="Coordinate shared projects, wedding preparations, and financial savings goals with clear participant responsibilities."
      />
      <Suspense
        fallback={<LoadingState rows={3} label="Loading plans and savings" />}
      >
        <PlansLiveContent />
      </Suspense>
    </div>
  );
}
