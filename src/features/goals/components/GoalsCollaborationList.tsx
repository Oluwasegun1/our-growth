"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Archive,
  Check,
  CheckCircle2,
  Compass,
  FolderKanban,
  Loader2,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";
import { AppButton } from "@/components/ui/app-button";
import { AvatarGroup, type AvatarGroupItem } from "@/components/ui/avatar-group";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { ConfirmationDialog } from "@/components/feedback/confirmation-dialog";
import { InputField } from "@/components/forms/input-field";
import { SelectField } from "@/components/forms/select-field";
import { TextAreaField } from "@/components/forms/textarea-field";
import { GoalCard } from "@/components/shared/goal-card";
import { SectionHeader } from "@/components/shared/section-header";
import { VisibilityControl } from "@/components/shared/visibility-control";
import { EmptyState } from "@/components/shared/empty-state";
import {
  addGoalMilestoneAction,
  updateGoalProgressAction,
} from "@/features/goals/actions";
import {
  PROGRESS_STEP_PERCENTAGES,
  formatGoalMetricNumber,
} from "@/features/goals/progress";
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
  goalType: "qualitative" | "measurable";
  currentValue: number;
  targetValue: number | null;
  unit: string | null;
  targetDate: string | null;
  progress: number;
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

type GoalLifecycleStatus =
  | "not_started"
  | "in_progress"
  | "paused"
  | "completed";

type StatusFilter = "all" | GoalLifecycleStatus;

const LIFECYCLE_STATUS_OPTIONS = [
  { value: "not_started", label: "Not started" },
  { value: "in_progress", label: "In progress" },
  { value: "paused", label: "Paused" },
  { value: "completed", label: "Completed" },
] as const;

const PACE_HEALTH_OPTIONS = [
  { value: "on_track", label: "On track" },
  { value: "at_risk", label: "At risk" },
] as const;

function normalizeLifecycleStatus(status: ItemStatus): GoalLifecycleStatus {
  if (
    status === "in_progress" ||
    status === "paused" ||
    status === "completed"
  ) {
    return status;
  }
  if (status === "active" || status === "on_track" || status === "at_risk") {
    return "in_progress";
  }
  return "not_started";
}

function statusHumanLabel(status: GoalLifecycleStatus): string {
  switch (status) {
    case "not_started":
      return "Not started";
    case "in_progress":
      return "In progress";
    case "paused":
      return "Paused";
    case "completed":
      return "Completed";
  }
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

  // Status filter state for keeping track of works across lifecycle stages
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>("all");

  // Per-item busy states
  const [busyMilestoneId, setBusyMilestoneId] = React.useState<string | null>(
    null,
  );
  const [busyQuickKey, setBusyQuickKey] = React.useState<string | null>(null);

  // Inline "+ Add milestone" composer state
  const [addingMilestoneGoalId, setAddingMilestoneGoalId] = React.useState<
    string | null
  >(null);
  const [newMilestoneTitle, setNewMilestoneTitle] = React.useState("");
  const [newMilestoneAssignee, setNewMilestoneAssignee] =
    React.useState("shared");
  const [addingMilestoneBusy, setAddingMilestoneBusy] = React.useState(false);

  // Archive dialog state
  const [archiveGoal, setArchiveGoal] =
    React.useState<GoalCollaborationItemView | null>(null);

  // Full "Update work & progress" modal state
  const [editingGoal, setEditingGoal] =
    React.useState<GoalCollaborationItemView | null>(null);
  const [modalStatus, setModalStatus] =
    React.useState<GoalLifecycleStatus>("in_progress");
  const [modalHealth, setModalHealth] =
    React.useState<HealthState>("on_track");
  const [modalUseMeasurable, setModalUseMeasurable] = React.useState(false);
  const [modalPercent, setModalPercent] = React.useState(0);
  const [modalCurrentValue, setModalCurrentValue] = React.useState("0");
  const [modalTargetValue, setModalTargetValue] = React.useState("");
  const [modalUnit, setModalUnit] = React.useState("");
  const [modalNote, setModalNote] = React.useState("");
  const [modalError, setModalError] = React.useState<string | null>(null);
  const [modalSaving, setModalSaving] = React.useState(false);

  const memberById = React.useMemo(
    () => new Map(members.map((m) => [m.userId, m])),
    [members],
  );

  const statusCounts = React.useMemo(() => {
    const counts: Record<StatusFilter, number> = {
      all: goals.length,
      not_started: 0,
      in_progress: 0,
      paused: 0,
      completed: 0,
    };
    for (const g of goals) {
      counts[normalizeLifecycleStatus(g.status)] += 1;
    }
    return counts;
  }, [goals]);

  const filteredGoals = React.useMemo(() => {
    if (statusFilter === "all") return goals;
    return goals.filter(
      (g) => normalizeLifecycleStatus(g.status) === statusFilter,
    );
  }, [goals, statusFilter]);

  const sharedGoals = filteredGoals.filter(
    (g) => g.ownership === "shared" || g.visibility === "shared",
  );
  const personalGoals = filteredGoals.filter(
    (g) => g.ownership !== "shared" && g.visibility !== "shared",
  );

  const milestoneResponsibilityOptions = React.useMemo(() => {
    const self = members.find((m) => m.isCurrentUser);
    const other = members.find((m) => !m.isCurrentUser);
    return [
      {
        value: "shared",
        label: other
          ? `Both (${self?.displayName ?? "You"} & ${other.displayName})`
          : "Both",
      },
      {
        value: `user:${currentUserId}`,
        label: self ? `${self.displayName} (You)` : "You",
      },
      ...(other
        ? [{ value: `user:${other.userId}`, label: other.displayName }]
        : []),
    ];
  }, [members, currentUserId]);

  function openUpdateModal(goal: GoalCollaborationItemView) {
    const lifecycle = normalizeLifecycleStatus(goal.status);
    const isMeasurable =
      goal.goalType === "measurable" &&
      goal.targetValue !== null &&
      goal.targetValue > 0;

    setEditingGoal(goal);
    setModalStatus(lifecycle);
    setModalHealth(goal.health);
    setModalUseMeasurable(isMeasurable);
    setModalPercent(goal.progress);
    setModalCurrentValue(formatGoalMetricNumber(goal.currentValue));
    setModalTargetValue(
      goal.targetValue !== null ? formatGoalMetricNumber(goal.targetValue) : "",
    );
    setModalUnit(goal.unit ?? "");
    setModalNote("");
    setModalError(null);
  }

  function applyPercentInModal(nextPct: number) {
    const clamped = Math.min(100, Math.max(0, Math.round(nextPct)));
    setModalPercent(clamped);

    if (modalUseMeasurable) {
      const targetNum = Number(modalTargetValue);
      if (Number.isFinite(targetNum) && targetNum > 0) {
        const computedVal = Number(((clamped / 100) * targetNum).toFixed(2));
        setModalCurrentValue(formatGoalMetricNumber(computedVal));
      }
    }

    if (clamped >= 100) {
      setModalStatus("completed");
    } else if (clamped > 0 && modalStatus === "not_started") {
      setModalStatus("in_progress");
    } else if (clamped < 100 && modalStatus === "completed") {
      setModalStatus("in_progress");
    }
  }

  function handleModalCurrentValueChange(raw: string) {
    setModalCurrentValue(raw);
    const currentNum = Number(raw);
    const targetNum = Number(modalTargetValue);
    if (
      Number.isFinite(currentNum) &&
      currentNum >= 0 &&
      Number.isFinite(targetNum) &&
      targetNum > 0
    ) {
      const pct = Math.min(100, Math.max(0, Math.round((currentNum / targetNum) * 100)));
      setModalPercent(pct);
      if (pct >= 100) {
        setModalStatus("completed");
      } else if (currentNum > 0 && modalStatus === "not_started") {
        setModalStatus("in_progress");
      } else if (pct < 100 && modalStatus === "completed") {
        setModalStatus("in_progress");
      }
    }
  }

  function handleModalTargetValueChange(raw: string) {
    setModalTargetValue(raw);
    const currentNum = Number(modalCurrentValue);
    const targetNum = Number(raw);
    if (
      Number.isFinite(currentNum) &&
      currentNum >= 0 &&
      Number.isFinite(targetNum) &&
      targetNum > 0
    ) {
      const pct = Math.min(100, Math.max(0, Math.round((currentNum / targetNum) * 100)));
      setModalPercent(pct);
    }
  }

  function handleModalStatusChange(next: string) {
    const lifecycle = next as GoalLifecycleStatus;
    setModalStatus(lifecycle);
    if (lifecycle === "completed" && modalPercent < 100) {
      setModalPercent(100);
      if (modalUseMeasurable) {
        const targetNum = Number(modalTargetValue);
        if (Number.isFinite(targetNum) && targetNum > 0) {
          setModalCurrentValue(formatGoalMetricNumber(targetNum));
        }
      }
    } else if (lifecycle === "not_started") {
      setModalPercent(0);
      if (modalUseMeasurable) {
        setModalCurrentValue("0");
      }
    }
  }

  async function handleSaveModalProgress(e: React.FormEvent) {
    e.preventDefault();
    if (!editingGoal || modalSaving) return;
    setModalError(null);

    if (modalUseMeasurable) {
      const targetNum = Number(modalTargetValue);
      const currentNum = Number(modalCurrentValue);
      if (!Number.isFinite(targetNum) || targetNum <= 0) {
        setModalError("Enter a target value greater than zero.");
        return;
      }
      if (!Number.isFinite(currentNum) || currentNum < 0) {
        setModalError("Enter a valid current value (0 or greater).");
        return;
      }

      setModalSaving(true);
      const res = await updateGoalProgressAction({
        goalId: editingGoal.id,
        status: modalStatus,
        health: modalHealth,
        currentValue: currentNum,
        targetValue: targetNum,
        unit: modalUnit,
        note: modalNote || undefined,
      });
      setModalSaving(false);

      if (!res.ok) {
        setModalError(res.error ?? "Could not save goal progress.");
        toast.error(res.error ?? "Could not save goal progress.");
        return;
      }

      toast.success(`Updated "${editingGoal.title}"`, {
        description: `${statusHumanLabel(res.data?.status ?? modalStatus)} · ${res.data?.progressPercent ?? modalPercent}%`,
      });
      setEditingGoal(null);
      router.refresh();
      return;
    }

    setModalSaving(true);
    const res = await updateGoalProgressAction({
      goalId: editingGoal.id,
      status: modalStatus,
      health: modalHealth,
      progressPercent: modalPercent,
      note: modalNote || undefined,
    });
    setModalSaving(false);

    if (!res.ok) {
      setModalError(res.error ?? "Could not save goal progress.");
      toast.error(res.error ?? "Could not save goal progress.");
      return;
    }

    toast.success(`Updated "${editingGoal.title}"`, {
      description: `${statusHumanLabel(res.data?.status ?? modalStatus)} · ${res.data?.progressPercent ?? modalPercent}%`,
    });
    setEditingGoal(null);
    router.refresh();
  }

  async function handleQuickStatusChange(
    goal: GoalCollaborationItemView,
    nextStatus: GoalLifecycleStatus,
  ) {
    const key = `${goal.id}:status:${nextStatus}`;
    setBusyQuickKey(key);
    const res = await updateGoalProgressAction({
      goalId: goal.id,
      status: nextStatus,
    });
    setBusyQuickKey(null);

    if (!res.ok) {
      toast.error(res.error ?? "Could not update status.");
      return;
    }

    const label = statusHumanLabel(res.data?.status ?? nextStatus);
    toast.success(`Marked "${goal.title}" as ${label.toLowerCase()}`);
    router.refresh();
  }

  async function handleQuickPercentClick(
    goal: GoalCollaborationItemView,
    percent: number,
  ) {
    const key = `${goal.id}:pct:${percent}`;
    setBusyQuickKey(key);
    const res = await updateGoalProgressAction({
      goalId: goal.id,
      progressPercent: percent,
    });
    setBusyQuickKey(null);

    if (!res.ok) {
      toast.error(res.error ?? "Could not update progress.");
      return;
    }

    const nextStatus = res.data?.status ?? normalizeLifecycleStatus(goal.status);
    toast.success(`${goal.title}: ${percent}%`, {
      description: statusHumanLabel(nextStatus),
    });
    router.refresh();
  }

  async function handleQuickMetricStep(
    goal: GoalCollaborationItemView,
    delta: number,
  ) {
    const nextVal = Math.max(0, Number((goal.currentValue + delta).toFixed(2)));
    const key = `${goal.id}:step:${delta > 0 ? "inc" : "dec"}`;
    setBusyQuickKey(key);
    const res = await updateGoalProgressAction({
      goalId: goal.id,
      currentValue: nextVal,
    });
    setBusyQuickKey(null);

    if (!res.ok) {
      toast.error(res.error ?? "Could not update count.");
      return;
    }

    toast.success(
      `${formatGoalMetricNumber(nextVal)}${
        goal.targetValue ? ` / ${formatGoalMetricNumber(goal.targetValue)}` : ""
      }${goal.unit ? ` ${goal.unit}` : ""} (${res.data?.progressPercent ?? goal.progress}%)`,
    );
    router.refresh();
  }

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

  async function handleAddMilestone(
    e: React.FormEvent,
    goal: GoalCollaborationItemView,
  ) {
    e.preventDefault();
    const trimmed = newMilestoneTitle.trim();
    if (!trimmed || addingMilestoneBusy) return;

    const isShared =
      goal.ownership === "shared" || goal.visibility === "shared";
    const responsibleMode =
      isShared && newMilestoneAssignee === "shared" ? "shared" : "user";
    const responsibleUserId =
      responsibleMode === "user"
        ? newMilestoneAssignee.startsWith("user:")
          ? newMilestoneAssignee.slice(5)
          : currentUserId
        : "";

    setAddingMilestoneBusy(true);
    const res = await addGoalMilestoneAction({
      goalId: goal.id,
      title: trimmed,
      dueDate: "",
      responsibleMode,
      responsibleUserId,
    });
    setAddingMilestoneBusy(false);

    if (!res.ok) {
      toast.error(res.error ?? "Could not add milestone.");
      return;
    }

    toast.success("Milestone added");
    setNewMilestoneTitle("");
    setAddingMilestoneGoalId(null);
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
    const isShared =
      goal.ownership === "shared" || goal.visibility === "shared";
    const avatars = buildAvatars(goal);
    const completedMs = goal.milestones.filter((m) => m.completed).length;
    const nextMs = goal.milestones.find((m) => !m.completed)?.title;
    const lifecycle = normalizeLifecycleStatus(goal.status);
    const isGoalBusy =
      busyQuickKey !== null && busyQuickKey.startsWith(`${goal.id}:`);
    const roundedTen = Math.round(goal.progress / 10) * 10;
    const isAddingMs = addingMilestoneGoalId === goal.id;

    return (
      <div key={goal.id} className="space-y-2">
        <GoalCard
          onSelect={() => openUpdateModal(goal)}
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
          <CardContent className="space-y-3.5 p-3.5">
            {/* Row 1: Lifecycle actions, collaboration avatars & visibility */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <AvatarGroup items={avatars} size="xs" showNames />

              <div className="flex flex-wrap items-center gap-2">
                {lifecycle === "not_started" ? (
                  <AppButton
                    type="button"
                    size="sm"
                    variant="default"
                    leftIcon={<Play />}
                    loading={busyQuickKey === `${goal.id}:status:in_progress`}
                    disabled={isGoalBusy}
                    onClick={() => handleQuickStatusChange(goal, "in_progress")}
                  >
                    Mark started
                  </AppButton>
                ) : null}

                {lifecycle === "in_progress" ? (
                  <>
                    <AppButton
                      type="button"
                      size="sm"
                      variant="outline"
                      leftIcon={<CheckCircle2 />}
                      loading={busyQuickKey === `${goal.id}:status:completed`}
                      disabled={isGoalBusy}
                      onClick={() => handleQuickStatusChange(goal, "completed")}
                    >
                      Mark complete
                    </AppButton>
                    <AppButton
                      type="button"
                      size="sm"
                      variant="ghost"
                      leftIcon={<Pause />}
                      loading={busyQuickKey === `${goal.id}:status:paused`}
                      disabled={isGoalBusy}
                      onClick={() => handleQuickStatusChange(goal, "paused")}
                    >
                      Pause
                    </AppButton>
                  </>
                ) : null}

                {lifecycle === "paused" ? (
                  <AppButton
                    type="button"
                    size="sm"
                    variant="outline"
                    leftIcon={<Play />}
                    loading={busyQuickKey === `${goal.id}:status:in_progress`}
                    disabled={isGoalBusy}
                    onClick={() => handleQuickStatusChange(goal, "in_progress")}
                  >
                    Resume work
                  </AppButton>
                ) : null}

                {lifecycle === "completed" ? (
                  <AppButton
                    type="button"
                    size="sm"
                    variant="outline"
                    leftIcon={<RotateCcw />}
                    loading={busyQuickKey === `${goal.id}:status:in_progress`}
                    disabled={isGoalBusy}
                    onClick={() => handleQuickStatusChange(goal, "in_progress")}
                  >
                    Reopen
                  </AppButton>
                ) : null}

                <AppButton
                  type="button"
                  size="sm"
                  variant="outline"
                  leftIcon={<SlidersHorizontal />}
                  disabled={isGoalBusy}
                  onClick={() => openUpdateModal(goal)}
                >
                  Update progress
                </AppButton>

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
                  disabled={isGoalBusy}
                  onClick={() => setArchiveGoal(goal)}
                >
                  Archive
                </AppButton>
              </div>
            </div>

            {/* Row 2: Quick percentage progress tracker (0%, 10%, 20% ... 100%) + unit stepper */}
            <div className="space-y-2 border-t border-border/70 pt-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-medium text-text-primary">
                  Track progress
                </span>

                <div className="flex items-center gap-2">
                  {goal.goalType === "measurable" &&
                  goal.targetValue &&
                  goal.targetValue > 0 ? (
                    <div className="inline-flex items-center gap-1 rounded-md border border-border bg-surface px-1.5 py-0.5">
                      <button
                        type="button"
                        aria-label={`Decrease ${goal.title} count by 1`}
                        disabled={isGoalBusy || goal.currentValue <= 0}
                        onClick={() => handleQuickMetricStep(goal, -1)}
                        className="inline-flex size-6 items-center justify-center rounded text-text-secondary hover:bg-surface-subtle hover:text-text-primary disabled:opacity-40 cursor-pointer"
                      >
                        <Minus className="size-3" aria-hidden="true" />
                      </button>
                      <span className="px-1 font-medium tabular-nums text-text-primary">
                        {formatGoalMetricNumber(goal.currentValue)} /{" "}
                        {formatGoalMetricNumber(goal.targetValue)}
                        {goal.unit ? ` ${goal.unit}` : ""}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase ${goal.title} count by 1`}
                        disabled={isGoalBusy}
                        onClick={() => handleQuickMetricStep(goal, 1)}
                        className="inline-flex size-6 items-center justify-center rounded text-text-secondary hover:bg-surface-subtle hover:text-text-primary disabled:opacity-40 cursor-pointer"
                      >
                        <Plus className="size-3" aria-hidden="true" />
                      </button>
                    </div>
                  ) : null}

                  <span className="tabular-nums text-text-secondary">
                    Current:{" "}
                    <strong className="font-medium text-text-primary">
                      {goal.progress}%
                    </strong>
                  </span>
                </div>
              </div>

              <div
                role="group"
                aria-label={`Set percentage progress for ${goal.title}`}
                className="flex flex-wrap gap-1.5"
              >
                {PROGRESS_STEP_PERCENTAGES.map((step) => {
                  const isExactOrRounded =
                    goal.progress === step ||
                    (roundedTen === step &&
                      (step > 0 || goal.progress === 0));
                  const isChipLoading =
                    busyQuickKey === `${goal.id}:pct:${step}`;

                  return (
                    <button
                      key={step}
                      type="button"
                      disabled={isGoalBusy}
                      aria-pressed={goal.progress === step}
                      onClick={() => handleQuickPercentClick(goal, step)}
                      className={cn(
                        "inline-flex min-h-8 min-w-11 items-center justify-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium tabular-nums transition-colors duration-[160ms] focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50 cursor-pointer",
                        isExactOrRounded
                          ? step === 100
                            ? "border-success bg-success-subtle text-success"
                            : "border-primary bg-primary-subtle text-primary"
                          : step < goal.progress
                            ? "border-border bg-surface text-text-primary hover:border-primary/60"
                            : "border-border/80 bg-surface/70 text-text-secondary hover:border-border-strong hover:bg-surface hover:text-text-primary",
                      )}
                    >
                      {isChipLoading ? (
                        <Loader2
                          className="size-3 animate-spin"
                          aria-hidden="true"
                        />
                      ) : null}
                      <span>{step}%</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Row 3: Milestones checklist + inline "+ Add milestone" */}
            <div className="space-y-2 border-t border-border/70 pt-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-text-secondary">
                <span className="font-medium text-text-primary">
                  Milestones &amp; checkpoints
                </span>
                <div className="flex items-center gap-2.5">
                  {goal.milestones.length > 0 ? (
                    <span className="tabular-nums">
                      {completedMs} / {goal.milestones.length} completed
                    </span>
                  ) : null}
                  {!isAddingMs ? (
                    <button
                      type="button"
                      onClick={() => {
                        setAddingMilestoneGoalId(goal.id);
                        setNewMilestoneTitle("");
                        setNewMilestoneAssignee(
                          isShared ? "shared" : `user:${currentUserId}`,
                        );
                      }}
                      className="inline-flex items-center gap-1 rounded-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring cursor-pointer"
                    >
                      <Plus className="size-3.5" aria-hidden="true" />
                      <span>Add milestone</span>
                    </button>
                  ) : null}
                </div>
              </div>

              {goal.milestones.length > 0 ? (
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
              ) : !isAddingMs ? (
                <p className="text-xs text-text-muted">
                  Break this work into small checkpoints anytime using &ldquo;Add
                  milestone&rdquo;.
                </p>
              ) : null}

              {isAddingMs ? (
                <form
                  onSubmit={(e) => handleAddMilestone(e, goal)}
                  className="flex flex-col gap-2 rounded-md border border-border bg-surface p-2.5 sm:flex-row sm:items-center"
                >
                  <div className="flex-1">
                    <InputField
                      label="New milestone title"
                      hideLabel
                      placeholder="e.g. Finish first draft or submit transcript"
                      value={newMilestoneTitle}
                      onChange={(e) => setNewMilestoneTitle(e.target.value)}
                      disabled={addingMilestoneBusy}
                      autoFocus
                    />
                  </div>
                  {isShared ? (
                    <div className="sm:w-48">
                      <SelectField
                        label="Responsible person"
                        hideLabel
                        value={newMilestoneAssignee}
                        onValueChange={setNewMilestoneAssignee}
                        options={milestoneResponsibilityOptions}
                        disabled={addingMilestoneBusy}
                      />
                    </div>
                  ) : null}
                  <div className="flex items-center justify-end gap-1.5">
                    <AppButton
                      type="button"
                      size="sm"
                      variant="ghost"
                      disabled={addingMilestoneBusy}
                      onClick={() => {
                        setAddingMilestoneGoalId(null);
                        setNewMilestoneTitle("");
                      }}
                    >
                      Cancel
                    </AppButton>
                    <AppButton
                      type="submit"
                      size="sm"
                      loading={addingMilestoneBusy}
                      loadingText="Adding…"
                      disabled={!newMilestoneTitle.trim()}
                    >
                      Add
                    </AppButton>
                  </div>
                </form>
              ) : null}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const filterTabs: { id: StatusFilter; label: string; count: number }[] = [
    { id: "all", label: "All works", count: statusCounts.all },
    {
      id: "not_started",
      label: "Not started",
      count: statusCounts.not_started,
    },
    {
      id: "in_progress",
      label: "In progress",
      count: statusCounts.in_progress,
    },
    ...(statusCounts.paused > 0 || statusFilter === "paused"
      ? [
          {
            id: "paused" as const,
            label: "Paused",
            count: statusCounts.paused,
          },
        ]
      : []),
    { id: "completed", label: "Completed", count: statusCounts.completed },
  ];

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

      {/* Work status filter & overview bar */}
      {goals.length > 0 ? (
        <div
          role="tablist"
          aria-label="Filter goals by work status"
          className="flex flex-wrap items-center gap-2"
        >
          {filterTabs.map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusFilter(tab.id)}
                className={cn(
                  "inline-flex min-h-9 items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors duration-[160ms] focus-visible:outline-2 focus-visible:outline-ring cursor-pointer",
                  active
                    ? "border-primary bg-primary-subtle text-primary"
                    : "border-border bg-surface text-text-secondary hover:border-border-strong hover:text-text-primary",
                )}
              >
                <span>{tab.label}</span>
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.2 text-[11px] tabular-nums",
                    active
                      ? "bg-primary/15 text-primary"
                      : "bg-surface-subtle text-text-muted",
                  )}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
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
            title={
              statusFilter === "all"
                ? "No shared goals yet"
                : `No ${statusHumanLabel(statusFilter).toLowerCase()} shared goals`
            }
            description={
              statusFilter === "all"
                ? "Create a shared goal for postgraduate studies, reading together, spiritual rhythm, or home preparation."
                : "Switch to All works to view shared goals in other stages."
            }
            action={
              statusFilter === "all" ? (
                <AppButton
                  asChild
                  size="sm"
                  variant="outline"
                  leftIcon={<Plus />}
                >
                  <Link href="/new/goal">Create shared goal</Link>
                </AppButton>
              ) : (
                <AppButton
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setStatusFilter("all")}
                >
                  Show all works
                </AppButton>
              )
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
            title={
              statusFilter === "all"
                ? "No personal goals yet"
                : `No ${statusHumanLabel(statusFilter).toLowerCase()} personal goals`
            }
            description={
              statusFilter === "all"
                ? "Add a personal milestone that stays private to your notebook."
                : "Switch to All works to view personal goals in other stages."
            }
            action={
              statusFilter === "all" ? (
                <AppButton
                  asChild
                  size="sm"
                  variant="outline"
                  leftIcon={<Plus />}
                >
                  <Link href="/new/goal">Create personal goal</Link>
                </AppButton>
              ) : (
                <AppButton
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setStatusFilter("all")}
                >
                  Show all works
                </AppButton>
              )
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

      {/* Update work & progress modal */}
      <Modal
        open={Boolean(editingGoal)}
        onOpenChange={(open) => {
          if (!open) setEditingGoal(null);
        }}
        title={
          editingGoal ? `Update "${editingGoal.title}"` : "Update progress"
        }
        description="Update work status, percentage completion, target metrics, or pace."
        size="md"
        loading={modalSaving}
        footer={
          <div className="flex w-full items-center justify-end gap-2">
            <AppButton
              type="button"
              variant="ghost"
              disabled={modalSaving}
              onClick={() => setEditingGoal(null)}
            >
              Cancel
            </AppButton>
            <AppButton
              type="submit"
              form="update-goal-progress-form"
              loading={modalSaving}
              loadingText="Saving…"
            >
              Save update
            </AppButton>
          </div>
        }
      >
        <form
          id="update-goal-progress-form"
          onSubmit={handleSaveModalProgress}
          className="space-y-5"
        >
          {modalError ? (
            <p
              role="alert"
              className="rounded-md border border-danger/40 bg-danger-subtle px-3 py-2 text-xs text-danger"
            >
              {modalError}
            </p>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField
              label="Work status"
              value={modalStatus}
              onValueChange={handleModalStatusChange}
              options={LIFECYCLE_STATUS_OPTIONS}
              disabled={modalSaving}
            />
            <SelectField
              label="Pace & health"
              value={modalHealth}
              onValueChange={(next) => setModalHealth(next as HealthState)}
              options={PACE_HEALTH_OPTIONS}
              disabled={modalSaving}
            />
          </div>

          <div className="space-y-3 rounded-lg border border-border bg-surface-subtle/45 p-4">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="goal-progress-range"
                className="text-sm font-medium text-text-primary"
              >
                Completion progress
              </label>
              <span className="text-sm font-semibold tabular-nums text-primary">
                {modalPercent}%
              </span>
            </div>

            <input
              id="goal-progress-range"
              type="range"
              min={0}
              max={100}
              step={1}
              value={modalPercent}
              disabled={modalSaving}
              onChange={(e) => applyPercentInModal(Number(e.target.value))}
              className="h-2 w-full cursor-pointer accent-primary"
            />

            <div className="flex flex-wrap gap-1.5">
              {PROGRESS_STEP_PERCENTAGES.map((step) => (
                <button
                  key={step}
                  type="button"
                  disabled={modalSaving}
                  onClick={() => applyPercentInModal(step)}
                  className={cn(
                    "inline-flex min-h-8 min-w-10 items-center justify-center rounded-md border px-2 py-0.5 text-xs font-medium tabular-nums transition-colors cursor-pointer",
                    modalPercent === step
                      ? "border-primary bg-primary-subtle text-primary"
                      : "border-border bg-surface text-text-secondary hover:border-border-strong hover:text-text-primary",
                  )}
                >
                  {step}%
                </button>
              ))}
            </div>

            {editingGoal?.goalType === "qualitative" ? (
              <label className="flex items-center gap-2 pt-1 text-xs text-text-secondary cursor-pointer">
                <input
                  type="checkbox"
                  checked={modalUseMeasurable}
                  disabled={modalSaving}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setModalUseMeasurable(checked);
                    if (checked && !modalTargetValue) {
                      setModalTargetValue("100");
                      setModalCurrentValue(String(modalPercent));
                    }
                  }}
                  className="size-4 rounded border-border accent-primary"
                />
                <span>
                  Track with a countable target (e.g. books, chapters, hours,
                  applications)
                </span>
              </label>
            ) : null}

            {modalUseMeasurable ? (
              <div className="grid gap-3 pt-1 sm:grid-cols-3">
                <InputField
                  label="Current done"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="any"
                  value={modalCurrentValue}
                  onChange={(e) =>
                    handleModalCurrentValueChange(e.target.value)
                  }
                  disabled={modalSaving}
                />
                <InputField
                  label="Target total"
                  type="number"
                  inputMode="decimal"
                  min="0.01"
                  step="any"
                  value={modalTargetValue}
                  onChange={(e) => handleModalTargetValueChange(e.target.value)}
                  disabled={modalSaving}
                />
                <InputField
                  label="Unit"
                  optional
                  placeholder="e.g. chapters"
                  value={modalUnit}
                  onChange={(e) => setModalUnit(e.target.value)}
                  disabled={modalSaving}
                />
              </div>
            ) : null}
          </div>

          {editingGoal &&
          (editingGoal.ownership === "shared" ||
            editingGoal.visibility === "shared") ? (
            <TextAreaField
              label="Shared timeline note"
              optional
              rows={2}
              placeholder="e.g. Drafted statement of purpose and shortlisted 3 universities"
              value={modalNote}
              onChange={(e) => setModalNote(e.target.value)}
              disabled={modalSaving}
            />
          ) : null}
        </form>
      </Modal>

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
