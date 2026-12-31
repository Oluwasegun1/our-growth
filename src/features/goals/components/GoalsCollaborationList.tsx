"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Archive,
  Check,
  Compass,
  FolderKanban,
  Loader2,
  Plus,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";
import { AppButton } from "@/components/ui/app-button";
import { AvatarGroup, type AvatarGroupItem } from "@/components/ui/avatar-group";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ConfirmationDialog } from "@/components/feedback/confirmation-dialog";
import { GoalCard } from "@/components/shared/goal-card";
import { SectionHeader } from "@/components/shared/section-header";
import { VisibilityControl } from "@/components/shared/visibility-control";
import { EmptyState } from "@/components/shared/empty-state";
import {
  archiveSharedRecordAction,
  toggleGoalMilestoneAction,
  updateRecordVisibilityAction,
} from "@/features/people/actions";
import { cn } from "@/lib/utils";
import type {
  GoalDomain,
  HealthState,
  ItemStatus,
  VisibilityScope,
} from "@/types/domain";

export interface GoalMilestoneItemView {
  id: string;
  title: string;
  completed: boolean;
  targetDate: string | null;
  responsibleMode: string;
  responsibleUserId: string | null;
}

export interface GoalCollaborationItemView {
  id: string;
  title: string;
  domain: GoalDomain;
  summary: string;
  progress?: number;
  status: ItemStatus;
  visibility: VisibilityScope;
  health: HealthState;
  ownership: "personal" | "shared";
  ownerLabel: string;
  targetLabel: string;
  createdBy: string;
  participantIds: string[];
  milestones: GoalMilestoneItemView[];
}

export interface GoalMemberView {
  userId: string;
  displayName: string;
  initials: string;
  avatarUrl: string | null;
  isCurrentUser: boolean;
}

export interface GoalsCollaborationListProps {
  currentUserId: string;
  members: GoalMemberView[];
  partner: GoalMemberView | null;
  goals: GoalCollaborationItemView[];
  projectsCount: number;
  savingsCount: number;
}

export function GoalsCollaborationList({
  currentUserId,
  members,
  partner,
  goals,
  projectsCount,
  savingsCount,
}: GoalsCollaborationListProps) {
  const router = useRouter();
  const [busyMilestoneId, setBusyMilestoneId] = React.useState<string | null>(
    null,
  );
  const [archiveGoal, setArchiveGoal] =
    React.useState<GoalCollaborationItemView | null>(null);

  const memberById = React.useMemo(
    () => new Map(members.map((m) => [m.userId, m])),
    [members],
  );

  const sharedGoals = goals.filter(
    (g) => g.ownership === "shared" || g.visibility === "shared",
  );
  const personalGoals = goals.filter(
    (g) => g.ownership !== "shared" && g.visibility !== "shared",
  );

  async function handleToggleMilestone(id: string, completed: boolean) {
    setBusyMilestoneId(id);
    const res = await toggleGoalMilestoneAction(id, completed);
    setBusyMilestoneId(null);
    if (!res.ok) {
      toast.error(res.error ?? "Could not update milestone.");
      return;
    }
    router.refresh();
  }

  async function handleVisibilityChange(goalId: string, next: VisibilityScope) {
    const res = await updateRecordVisibilityAction({
      table: "goals",
      id: goalId,
      visibility: next,
    });
    if (!res.ok) {
      toast.error(res.error ?? "Could not update visibility.");
      return;
    }
    toast.success("Goal visibility updated");
    router.refresh();
  }

  async function handleConfirmArchive() {
    if (!archiveGoal) return;
    const res = await archiveSharedRecordAction({
      entityType: "goal",
      entityId: archiveGoal.id,
    });
    if (!res.ok) {
      toast.error(res.error ?? "Could not archive goal.");
      return;
    }
    toast.success(`Archived "${archiveGoal.title}"`);
    setArchiveGoal(null);
    router.refresh();
  }

  function buildAvatars(goal: GoalCollaborationItemView): AvatarGroupItem[] {
    const isShared =
      goal.ownership === "shared" || goal.visibility === "shared";
    const ids =
      goal.participantIds.length > 0
        ? goal.participantIds
        : isShared
          ? members.map((m) => m.userId)
          : [goal.createdBy];

    return ids.map((id) => {
      const m = memberById.get(id);
      return {
        id,
        name: m
          ? m.isCurrentUser
            ? `${m.displayName} (You)`
            : m.displayName
          : "Member",
        initials: m?.initials ?? "OG",
        src: m?.avatarUrl ?? null,
      };
    });
  }

  function milestoneAssigneeLabel(ms: GoalMilestoneItemView): string {
    if (ms.responsibleMode === "shared") return "Both";
    if (!ms.responsibleUserId) return "Personal";
    if (ms.responsibleUserId === currentUserId) return "You";
    return memberById.get(ms.responsibleUserId)?.displayName ?? "Partner";
  }

  function renderGoalWithCollaboration(goal: GoalCollaborationItemView) {
    const isCreator = goal.createdBy === currentUserId;
    const avatars = buildAvatars(goal);
    const completedMs = goal.milestones.filter((m) => m.completed).length;
    const nextMs = goal.milestones.find((m) => !m.completed)?.title;

    return (
      <div key={goal.id} className="space-y-2">
        <GoalCard
          goal={{
            id: goal.id,
            title: goal.title,
            domain: goal.domain,
            summary: goal.summary,
            progress: goal.progress,
            status: goal.status,
            visibility: goal.visibility,
            health: goal.health,
            ownerLabel: goal.ownerLabel,
            targetLabel: goal.targetLabel,
            nextMilestone: nextMs,
          }}
        />

        <Card className="border-border/80 bg-surface-subtle/35">
          <CardContent className="space-y-3 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <AvatarGroup items={avatars} size="xs" showNames />
              <div className="flex flex-wrap items-center gap-2">
                {isCreator ? (
                  <VisibilityControl
                    value={goal.visibility}
                    onChange={(next) => handleVisibilityChange(goal.id, next)}
                  />
                ) : null}
                <AppButton
                  type="button"
                  size="sm"
                  variant="ghost"
                  leftIcon={<Archive />}
                  onClick={() => setArchiveGoal(goal)}
                >
                  Archive
                </AppButton>
              </div>
            </div>

            {goal.milestones.length > 0 ? (
              <div className="space-y-1.5 border-t border-border/70 pt-2.5">
                <div className="flex items-center justify-between text-xs text-text-secondary">
                  <span className="font-medium text-text-primary">
                    Milestones
                  </span>
                  <span className="tabular-nums">
                    {completedMs} / {goal.milestones.length} completed
                  </span>
                </div>
                <ul className="space-y-1.5">
                  {goal.milestones.map((ms) => {
                    const isBusy = busyMilestoneId === ms.id;
                    return (
                      <li
                        key={ms.id}
                        className="flex items-center justify-between gap-3 rounded-md border border-border/70 bg-surface px-3 py-1.5"
                      >
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={ms.completed}
                          disabled={isBusy}
                          onClick={() =>
                            handleToggleMilestone(ms.id, !ms.completed)
                          }
                          className="flex min-h-9 flex-1 items-center gap-2.5 text-left text-xs sm:text-sm focus-visible:outline-2 focus-visible:outline-ring cursor-pointer"
                        >
                          {isBusy ? (
                            <Loader2
                              className="size-4 shrink-0 animate-spin text-primary"
                              aria-hidden="true"
                            />
                          ) : (
                            <span
                              className={cn(
                                "flex size-4 shrink-0 items-center justify-center rounded border transition-colors",
                                ms.completed
                                  ? "border-success bg-success text-success-foreground"
                                  : "border-border-strong bg-surface",
                              )}
                            >
                              {ms.completed ? (
                                <Check
                                  className="size-3 stroke-[2.5]"
                                  aria-hidden="true"
                                />
                              ) : null}
                            </span>
                          )}
                          <span
                            className={cn(
                              "text-text-primary",
                              ms.completed &&
                                "text-text-secondary line-through",
                            )}
                          >
                            {ms.title}
                          </span>
                        </button>
                        <div className="flex shrink-0 items-center gap-2 text-xs text-text-muted">
                          {ms.targetDate ? (
                            <span className="hidden sm:inline tabular-nums">
                              {ms.targetDate}
                            </span>
                          ) : null}
                          <Badge variant="outline">
                            {milestoneAssigneeLabel(ms)}
                          </Badge>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {!partner ? (
        <Card className="border-primary/20 bg-primary-subtle/35">
          <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="space-y-0.5">
              <p className="text-sm font-medium text-text-primary">
                Invite your partner to collaborate on shared goals
              </p>
              <p className="type-caption text-text-secondary">
                Once they join your workspace, both of you can share milestones
                and assign responsibilities without turning growth into a
                competition.
              </p>
            </div>
            <AppButton asChild size="sm" variant="outline" leftIcon={<UserPlus />}>
              <Link href="/people">Invite partner</Link>
            </AppButton>
          </CardContent>
        </Card>
      ) : null}

      {/* Shared goals */}
      <section aria-labelledby="shared-goals-heading" className="space-y-4">
        <SectionHeader
          id="shared-goals-heading"
          title="Shared goals"
          description={
            partner
              ? `Milestones you and ${partner.displayName} are building together.`
              : "Shared milestones visible to your workspace."
          }
          badge={<Badge variant="primary">{sharedGoals.length}</Badge>}
        />
        {sharedGoals.length === 0 ? (
          <EmptyState
            size="sm"
            icon={<Compass />}
            title="No shared goals yet"
            description="Create a shared goal for postgraduate studies, reading together, spiritual rhythm, or home preparation."
            action={
              <AppButton asChild size="sm" variant="outline" leftIcon={<Plus />}>
                <Link href="/new/goal">Create shared goal</Link>
              </AppButton>
            }
          />
        ) : (
          <div className="space-y-5">
            {sharedGoals.map((g) => renderGoalWithCollaboration(g))}
          </div>
        )}
      </section>

      {/* Personal goals */}
      <section aria-labelledby="personal-goals-heading" className="space-y-4">
        <SectionHeader
          id="personal-goals-heading"
          title="Personal goals"
          description="Your own milestones — private or counts-only unless you choose to share."
          badge={<Badge variant="outline">{personalGoals.length}</Badge>}
        />
        {personalGoals.length === 0 ? (
          <EmptyState
            size="sm"
            icon={<Compass />}
            title="No personal goals yet"
            description="Add a personal milestone that stays private to your notebook."
            action={
              <AppButton asChild size="sm" variant="outline" leftIcon={<Plus />}>
                <Link href="/new/goal">Create personal goal</Link>
              </AppButton>
            }
          />
        ) : (
          <div className="space-y-5">
            {personalGoals.map((g) => renderGoalWithCollaboration(g))}
          </div>
        )}
      </section>

      {/* Cross-link to Plans & Savings */}
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4">
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-md bg-accent-subtle text-accent"
            >
              <FolderKanban className="size-4" />
            </span>
            <div className="space-y-0.5">
              <p className="text-sm font-medium text-text-primary">
                Shared projects, wedding plans &amp; savings funds
              </p>
              <p className="type-caption text-text-secondary">
                {projectsCount} active{" "}
                {projectsCount === 1 ? "project" : "projects"} · {savingsCount}{" "}
                savings {savingsCount === 1 ? "goal" : "goals"}
              </p>
            </div>
          </div>
          <AppButton asChild variant="outline" size="sm">
            <Link href="/plans">Open Plans &amp; Savings</Link>
          </AppButton>
        </CardContent>
      </Card>

      <ConfirmationDialog
        open={Boolean(archiveGoal)}
        onOpenChange={(open) => {
          if (!open) setArchiveGoal(null);
        }}
        title={
          archiveGoal ? `Archive "${archiveGoal.title}"?` : "Archive goal?"
        }
        description="Important shared goals are archived rather than silently deleted."
        consequenceNote={
          archiveGoal &&
          (archiveGoal.ownership === "shared" ||
            archiveGoal.visibility === "shared")
            ? "Archiving marks this shared goal inactive for both members and records the action in your shared workspace history."
            : "Archiving moves this goal out of your active list."
        }
        confirmLabel="Archive goal"
        tone="warning"
        onConfirm={handleConfirmArchive}
      />
    </div>
  );
}
