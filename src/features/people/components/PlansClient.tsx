"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Archive,
  Check,
  CheckCircle2,
  FolderKanban,
  HeartHandshake,
  Loader2,
  Plus,
  Receipt,
  UserPlus,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { AppButton } from "@/components/ui/app-button";
import { Avatar } from "@/components/ui/avatar";
import { AvatarGroup, type AvatarGroupItem } from "@/components/ui/avatar-group";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { ConfirmationDialog } from "@/components/feedback/confirmation-dialog";
import { DatePicker } from "@/components/forms/date-picker";
import { InputField } from "@/components/forms/input-field";
import { SelectField } from "@/components/forms/select-field";
import { TextAreaField } from "@/components/forms/textarea-field";
import { ProgressIndicator } from "@/components/shared/progress-indicator";
import { SectionHeader } from "@/components/shared/section-header";
import { VisibilityControl } from "@/components/shared/visibility-control";
import { EmptyState } from "@/components/shared/empty-state";
import {
  archiveSharedRecordAction,
  confirmSavingsTransactionAction,
  recordSavingsTransactionAction,
  toggleProjectItemAction,
  updateRecordVisibilityAction,
} from "@/features/people/actions";
import {
  PROJECT_CATEGORY_OPTIONS,
  labelFor,
} from "@/features/quick-actions/config/options";
import { cn } from "@/lib/utils";
import type { VisibilityScope } from "@/types/domain";

export interface PlanMemberView {
  userId: string;
  displayName: string;
  initials: string;
  avatarUrl: string | null;
  isCurrentUser: boolean;
}

export interface ProjectItemView {
  id: string;
  kind: "milestone" | "task";
  title: string;
  completed: boolean;
  dueDate: string | null;
  responsibleMode: string;
  responsibleUserId: string | null;
}

export interface ProjectPlanView {
  id: string;
  name: string;
  description: string | null;
  notes: string | null;
  kind: string;
  category: string;
  status: string;
  visibility: VisibilityScope;
  createdBy: string;
  startDate: string | null;
  targetDate: string | null;
  participantIds: string[];
  linkedGoalTitles: string[];
  linkedSavingsNames: string[];
  weddingDetails: {
    weddingType: string;
    weddingDate: string | null;
    estimatedBudget: number | null;
    currency: string;
    location: string | null;
    expectedGuests: number | null;
  } | null;
  items: ProjectItemView[];
}

export interface SavingsTransactionView {
  id: string;
  entryType: "contribution" | "withdrawal" | "adjustment";
  amount: number;
  transactionDate: string;
  reference: string | null;
  description: string | null;
  confirmationStatus: "pending" | "confirmed";
  contributorId: string;
  contributorName: string;
  contributorInitials: string;
  recordedById: string;
}

export interface SavingsGoalPlanView {
  id: string;
  name: string;
  description: string | null;
  currency: string;
  targetAmount: number;
  targetDate: string | null;
  ownership: "personal" | "shared";
  visibility: VisibilityScope;
  contributionArrangement: string;
  createdBy: string;
  projectName: string | null;
  participantIds: string[];
  confirmedNetTotal: number;
  pendingContributionsTotal: number;
  transactions: SavingsTransactionView[];
}

export interface PlansClientProps {
  currentUserId: string;
  todayIso: string;
  members: PlanMemberView[];
  partner: PlanMemberView | null;
  projects: ProjectPlanView[];
  savingsGoals: SavingsGoalPlanView[];
}

const WEDDING_SECTIONS = [
  "Budget & expenses",
  "Guest list",
  "Vendors",
  "Tasks & responsibilities",
  "Timeline & milestones",
  "Payments & deposits",
  "Documents & receipts",
  "Decisions & notes",
] as const;

export function PlansClient({
  currentUserId,
  todayIso,
  members,
  partner,
  projects,
  savingsGoals,
}: PlansClientProps) {
  const router = useRouter();
  const memberById = React.useMemo(
    () => new Map(members.map((m) => [m.userId, m])),
    [members],
  );

  // Transaction recording modal state
  const [txGoal, setTxGoal] = React.useState<SavingsGoalPlanView | null>(null);
  const [txEntryType, setTxEntryType] = React.useState<
    "contribution" | "withdrawal" | "adjustment"
  >("contribution");
  const [txContributorId, setTxContributorId] =
    React.useState<string>(currentUserId);
  const [txAmount, setTxAmount] = React.useState("");
  const [txDate, setTxDate] = React.useState(todayIso);
  const [txReference, setTxReference] = React.useState("");
  const [txDescription, setTxDescription] = React.useState("");
  const [txConfirmationStatus, setTxConfirmationStatus] = React.useState<
    "pending" | "confirmed"
  >("confirmed");
  const [txErrors, setTxErrors] = React.useState<Record<string, string>>({});
  const [txSubmitting, setTxSubmitting] = React.useState(false);

  // Archive confirmation dialog state
  const [archiveTarget, setArchiveTarget] = React.useState<{
    entityType: "project" | "savings_goal";
    entityId: string;
    label: string;
    isShared: boolean;
  } | null>(null);

  const [busyItemId, setBusyItemId] = React.useState<string | null>(null);
  const [busyConfirmTxId, setBusyConfirmTxId] = React.useState<string | null>(
    null,
  );

  function openTransactionModal(goal: SavingsGoalPlanView) {
    setTxGoal(goal);
    setTxEntryType("contribution");
    setTxContributorId(currentUserId);
    setTxAmount("");
    setTxDate(todayIso);
    setTxReference("");
    setTxDescription("");
    setTxConfirmationStatus(
      goal.ownership === "shared" && partner ? "pending" : "confirmed",
    );
    setTxErrors({});
  }

  async function handleRecordTransaction(e: React.FormEvent) {
    e.preventDefault();
    if (!txGoal || txSubmitting) return;

    setTxSubmitting(true);
    setTxErrors({});

    const result = await recordSavingsTransactionAction({
      savingsGoalId: txGoal.id,
      contributorId: txContributorId,
      entryType: txEntryType,
      amount: txAmount,
      transactionDate: txDate,
      reference: txReference,
      description: txDescription,
      confirmationStatus: txConfirmationStatus,
    });

    setTxSubmitting(false);

    if (!result.ok) {
      if (result.fieldErrors) setTxErrors(result.fieldErrors);
      toast.error(result.error ?? "Please check the transaction details.");
      return;
    }

    toast.success("Ledger entry recorded", {
      description:
        txConfirmationStatus === "pending"
          ? "Saved as pending so your partner can confirm it."
          : "Added to the savings ledger history.",
    });
    setTxGoal(null);
    router.refresh();
  }

  async function handleConfirmTransaction(txId: string) {
    setBusyConfirmTxId(txId);
    const res = await confirmSavingsTransactionAction(txId);
    setBusyConfirmTxId(null);
    if (!res.ok) {
      toast.error(res.error ?? "Could not confirm ledger entry.");
      return;
    }
    toast.success("Entry confirmed");
    router.refresh();
  }

  async function handleToggleProjectItem(itemId: string, nextCompleted: boolean) {
    setBusyItemId(itemId);
    const res = await toggleProjectItemAction(itemId, nextCompleted);
    setBusyItemId(null);
    if (!res.ok) {
      toast.error(res.error ?? "Could not update item.");
      return;
    }
    router.refresh();
  }

  async function handleChangeVisibility(
    table: "projects" | "savings_goals",
    id: string,
    visibility: VisibilityScope,
  ) {
    const res = await updateRecordVisibilityAction({ table, id, visibility });
    if (!res.ok) {
      toast.error(res.error ?? "Could not update visibility.");
      return;
    }
    toast.success("Visibility updated");
    router.refresh();
  }

  async function handleConfirmArchive() {
    if (!archiveTarget) return;
    const res = await archiveSharedRecordAction({
      entityType: archiveTarget.entityType,
      entityId: archiveTarget.entityId,
    });
    if (!res.ok) {
      toast.error(res.error ?? "Could not archive record.");
      return;
    }
    toast.success(`Archived "${archiveTarget.label}"`);
    setArchiveTarget(null);
    router.refresh();
  }

  function buildParticipantAvatars(
    participantIds: string[],
    createdBy: string,
    isShared: boolean,
  ): AvatarGroupItem[] {
    const ids =
      participantIds.length > 0
        ? participantIds
        : isShared
          ? members.map((m) => m.userId)
          : [createdBy];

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

  function responsibilityLabel(mode: string, userId: string | null): string {
    if (mode === "shared") return "Both";
    if (!userId) return "Personal";
    if (userId === currentUserId) return "You";
    return memberById.get(userId)?.displayName ?? "Partner";
  }

  const sharedSavings = savingsGoals.filter(
    (g) => g.ownership === "shared" || g.visibility === "shared",
  );
  const personalSavings = savingsGoals.filter(
    (g) => g.ownership !== "shared" && g.visibility !== "shared",
  );

  return (
    <div className="space-y-9">
      {!partner ? (
        <Card className="border-primary/20 bg-primary-subtle/35">
          <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4">
            <div className="space-y-0.5">
              <p className="text-sm font-medium text-text-primary">
                Collaborate on shared projects and savings
              </p>
              <p className="type-caption text-text-secondary">
                Invite your partner in People &amp; Workspace so both of you can
                plan milestones and record contributions together.
              </p>
            </div>
            <AppButton asChild size="sm" variant="outline" leftIcon={<UserPlus />}>
              <Link href="/people">Invite partner</Link>
            </AppButton>
          </CardContent>
        </Card>
      ) : null}

      {/* Shared projects & wedding plans */}
      <section aria-labelledby="projects-heading" className="space-y-4">
        <SectionHeader
          id="projects-heading"
          title="Projects & wedding plans"
          description="Shared undertakings, milestones, tasks, and connected financial goals."
          badge={<Badge variant="outline">{projects.length}</Badge>}
          action={
            <div className="flex flex-wrap items-center gap-2">
              <AppButton asChild variant="outline" size="sm" leftIcon={<HeartHandshake />}>
                <Link href="/new/wedding">Wedding plan</Link>
              </AppButton>
              <AppButton asChild size="sm" leftIcon={<Plus />}>
                <Link href="/new/project">New project</Link>
              </AppButton>
            </div>
          }
        />

        {projects.length === 0 ? (
          <EmptyState
            size="sm"
            icon={<FolderKanban />}
            title="No projects or wedding plans yet"
            description="Organise moving home, postgraduate preparation, wedding planning, or a joint project together."
            action={
              <AppButton asChild variant="outline" size="sm" leftIcon={<Plus />}>
                <Link href="/new/project">Create shared project</Link>
              </AppButton>
            }
          />
        ) : (
          <div className="space-y-4">
            {projects.map((proj) => {
              const isShared = proj.visibility === "shared";
              const isCreator = proj.createdBy === currentUserId;
              const avatars = buildParticipantAvatars(
                proj.participantIds,
                proj.createdBy,
                isShared,
              );
              const completedItems = proj.items.filter((i) => i.completed).length;

              return (
                <Card key={proj.id}>
                  <CardContent className="space-y-4 p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge
                            variant={proj.kind === "wedding" ? "accent" : "primary"}
                          >
                            {proj.kind === "wedding"
                              ? "Wedding plan"
                              : labelFor(PROJECT_CATEGORY_OPTIONS, proj.category)}
                          </Badge>
                          <Badge variant="outline">
                            {isShared ? "Shared plan" : "Personal plan"}
                          </Badge>
                        </div>
                        <h3 className="font-serif text-lg font-medium text-text-primary">
                          {proj.name}
                        </h3>
                        {proj.description ? (
                          <p className="text-sm text-text-secondary">
                            {proj.description}
                          </p>
                        ) : null}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <AvatarGroup items={avatars} size="xs" showNames />
                        <VisibilityControl
                          value={proj.visibility}
                          readOnly={!isCreator}
                          onChange={(next) =>
                            handleChangeVisibility("projects", proj.id, next)
                          }
                        />
                        <AppButton
                          type="button"
                          variant="ghost"
                          size="sm"
                          leftIcon={<Archive />}
                          onClick={() =>
                            setArchiveTarget({
                              entityType: "project",
                              entityId: proj.id,
                              label: proj.name,
                              isShared,
                            })
                          }
                        >
                          Archive
                        </AppButton>
                      </div>
                    </div>

                    {/* Metadata dates & linked modules */}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-text-secondary">
                      {proj.startDate ? (
                        <span>Starts: {proj.startDate}</span>
                      ) : null}
                      {proj.targetDate ? (
                        <span>Target: {proj.targetDate}</span>
                      ) : null}
                      {proj.linkedGoalTitles.length > 0 ? (
                        <span>
                          Linked goals:{" "}
                          <strong className="font-medium text-text-primary">
                            {proj.linkedGoalTitles.join(", ")}
                          </strong>
                        </span>
                      ) : null}
                      {proj.linkedSavingsNames.length > 0 ? (
                        <span>
                          Savings funds:{" "}
                          <strong className="font-medium text-primary">
                            {proj.linkedSavingsNames.join(", ")}
                          </strong>
                        </span>
                      ) : null}
                    </div>

                    {/* Wedding Progressive Workspace Sections */}
                    {proj.kind === "wedding" && proj.weddingDetails ? (
                      <div className="space-y-3 rounded-lg border border-border bg-surface-subtle/60 p-3.5">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-secondary">
                          <span className="font-medium capitalize text-text-primary">
                            {proj.weddingDetails.weddingType} ceremony
                          </span>
                          {proj.weddingDetails.weddingDate ? (
                            <span>Date: {proj.weddingDetails.weddingDate}</span>
                          ) : null}
                          {proj.weddingDetails.estimatedBudget ? (
                            <span className="tabular-nums">
                              Estimated budget: {proj.weddingDetails.currency}{" "}
                              {Number(
                                proj.weddingDetails.estimatedBudget,
                              ).toLocaleString()}
                            </span>
                          ) : null}
                          {proj.weddingDetails.location ? (
                            <span>Location: {proj.weddingDetails.location}</span>
                          ) : null}
                          {proj.weddingDetails.expectedGuests ? (
                            <span>
                              Expected guests:{" "}
                              {proj.weddingDetails.expectedGuests}
                            </span>
                          ) : null}
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {WEDDING_SECTIONS.map((sec) => (
                            <span
                              key={sec}
                              className="rounded-md border border-border bg-surface px-2.5 py-1 text-[11px] text-text-secondary"
                            >
                              {sec}
                            </span>
                          ))}
                        </div>
                      </div>
                    ) : null}

                    {/* Interactive Milestones & Tasks */}
                    {proj.items.length > 0 ? (
                      <div className="space-y-2.5 border-t border-border pt-3">
                        <div className="flex items-center justify-between text-xs text-text-secondary">
                          <span className="font-medium text-text-primary">
                            Milestones &amp; tasks
                          </span>
                          <span className="tabular-nums">
                            {completedItems} of {proj.items.length} completed
                          </span>
                        </div>
                        <ul className="space-y-1.5">
                          {proj.items.map((item) => {
                            const isBusy = busyItemId === item.id;
                            return (
                              <li
                                key={item.id}
                                className="flex items-center justify-between gap-3 rounded-md border border-border/70 bg-surface-subtle/40 px-3 py-2"
                              >
                                <button
                                  type="button"
                                  role="checkbox"
                                  aria-checked={item.completed}
                                  disabled={isBusy}
                                  onClick={() =>
                                    handleToggleProjectItem(
                                      item.id,
                                      !item.completed,
                                    )
                                  }
                                  className="flex min-h-9 flex-1 items-center gap-2.5 text-left text-sm focus-visible:outline-2 focus-visible:outline-ring cursor-pointer"
                                >
                                  {isBusy ? (
                                    <Loader2
                                      className="size-4 shrink-0 animate-spin text-primary"
                                      aria-hidden="true"
                                    />
                                  ) : (
                                    <span
                                      className={cn(
                                        "flex size-4.5 shrink-0 items-center justify-center rounded border transition-colors",
                                        item.completed
                                          ? "border-success bg-success text-success-foreground"
                                          : "border-border-strong bg-surface",
                                      )}
                                    >
                                      {item.completed ? (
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
                                      item.completed &&
                                        "text-text-secondary line-through",
                                    )}
                                  >
                                    {item.title}
                                  </span>
                                </button>
                                <div className="flex shrink-0 items-center gap-2 text-xs text-text-muted">
                                  <Badge variant="outline">
                                    {item.kind === "milestone"
                                      ? "Milestone"
                                      : "Task"}
                                  </Badge>
                                  <span>
                                    {responsibilityLabel(
                                      item.responsibleMode,
                                      item.responsibleUserId,
                                    )}
                                  </span>
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ) : null}

                    {proj.notes ? (
                      <p className="border-t border-border pt-2.5 text-xs leading-relaxed text-text-secondary">
                        Notes: {proj.notes}
                      </p>
                    ) : null}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* Shared savings goals */}
      <section aria-labelledby="shared-savings-heading" className="space-y-4">
        <SectionHeader
          id="shared-savings-heading"
          title="Shared savings goals"
          description="Joint targets with a transparent, immutable contribution and adjustment history."
          badge={<Badge variant="outline">{sharedSavings.length}</Badge>}
          action={
            <AppButton asChild size="sm" leftIcon={<Plus />}>
              <Link href="/new/savings">New savings goal</Link>
            </AppButton>
          }
        />

        {sharedSavings.length === 0 ? (
          <EmptyState
            size="sm"
            icon={<Wallet />}
            title="No shared savings goals yet"
            description="Create a Wedding Fund, future home fund, or shared savings goal where both partners can record entries."
            action={
              <AppButton asChild variant="outline" size="sm" leftIcon={<Plus />}>
                <Link href="/new/savings">Create shared savings goal</Link>
              </AppButton>
            }
          />
        ) : (
          <div className="space-y-4">
            {sharedSavings.map((goal) => (
              <SavingsGoalLedgerCard
                key={goal.id}
                goal={goal}
                isCreator={goal.createdBy === currentUserId}
                avatars={buildParticipantAvatars(
                  goal.participantIds,
                  goal.createdBy,
                  true,
                )}
                busyConfirmTxId={busyConfirmTxId}
                onRecordEntry={() => openTransactionModal(goal)}
                onConfirmTx={handleConfirmTransaction}
                onChangeVisibility={(next) =>
                  handleChangeVisibility("savings_goals", goal.id, next)
                }
                onArchive={() =>
                  setArchiveTarget({
                    entityType: "savings_goal",
                    entityId: goal.id,
                    label: goal.name,
                    isShared: true,
                  })
                }
              />
            ))}
          </div>
        )}
      </section>

      {/* Personal savings goals */}
      <section aria-labelledby="personal-savings-heading" className="space-y-4">
        <SectionHeader
          id="personal-savings-heading"
          title="Personal savings goals"
          description="Private savings records visible only to you unless you explicitly share them."
          badge={<Badge variant="outline">{personalSavings.length}</Badge>}
        />

        {personalSavings.length === 0 ? (
          <EmptyState
            size="sm"
            icon={<Wallet />}
            title="No personal savings goals"
            description="Personal savings goals remain separate from your shared workspace funds."
          />
        ) : (
          <div className="space-y-4">
            {personalSavings.map((goal) => (
              <SavingsGoalLedgerCard
                key={goal.id}
                goal={goal}
                isCreator={goal.createdBy === currentUserId}
                avatars={buildParticipantAvatars(
                  goal.participantIds,
                  goal.createdBy,
                  false,
                )}
                busyConfirmTxId={busyConfirmTxId}
                onRecordEntry={() => openTransactionModal(goal)}
                onConfirmTx={handleConfirmTransaction}
                onChangeVisibility={(next) =>
                  handleChangeVisibility("savings_goals", goal.id, next)
                }
                onArchive={() =>
                  setArchiveTarget({
                    entityType: "savings_goal",
                    entityId: goal.id,
                    label: goal.name,
                    isShared: false,
                  })
                }
              />
            ))}
          </div>
        )}
      </section>

      {/* Record Contribution / Withdrawal / Adjustment Modal */}
      <Modal
        open={Boolean(txGoal)}
        onOpenChange={(open) => {
          if (!open) setTxGoal(null);
        }}
        title={
          txGoal ? `Record ledger entry — ${txGoal.name}` : "Record ledger entry"
        }
        description="Entries maintain a permanent audit trail. Recording an entry here does not transfer funds between bank accounts."
        loading={txSubmitting}
        footer={
          <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <AppButton
              type="button"
              variant="outline"
              disabled={txSubmitting}
              onClick={() => setTxGoal(null)}
            >
              Cancel
            </AppButton>
            <AppButton
              type="submit"
              form="record-savings-tx-form"
              loading={txSubmitting}
            >
              Save entry
            </AppButton>
          </div>
        }
      >
        <form
          id="record-savings-tx-form"
          onSubmit={handleRecordTransaction}
          className="space-y-4"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField
              label="Entry type"
              required
              value={txEntryType}
              onValueChange={(v) =>
                setTxEntryType(
                  v as "contribution" | "withdrawal" | "adjustment",
                )
              }
              options={[
                { value: "contribution", label: "Contribution (+)" },
                { value: "withdrawal", label: "Withdrawal (-)" },
                { value: "adjustment", label: "Balance adjustment (+)" },
              ]}
            />
            <SelectField
              label="Contributor"
              required
              value={txContributorId}
              onValueChange={setTxContributorId}
              error={txErrors.contributorId}
              options={
                txGoal?.ownership === "shared" ||
                txGoal?.visibility === "shared"
                  ? members.map((m) => ({
                      value: m.userId,
                      label: m.isCurrentUser
                        ? `${m.displayName} (You)`
                        : m.displayName,
                    }))
                  : members
                      .filter((m) => m.userId === currentUserId)
                      .map((m) => ({
                        value: m.userId,
                        label: `${m.displayName} (You)`,
                      }))
              }
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <InputField
              label={`Amount (${txGoal?.currency ?? "NGN"})`}
              type="number"
              inputMode="decimal"
              min="0.01"
              step="0.01"
              required
              placeholder="e.g. 250000"
              value={txAmount}
              onChange={(e) => setTxAmount(e.target.value)}
              error={txErrors.amount}
            />
            <DatePicker
              label="Date"
              value={txDate}
              onChange={(e) => setTxDate(e.target.value)}
              error={txErrors.transactionDate}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <InputField
              label="Reference or receipt"
              placeholder="Optional bank ref or receipt ID"
              value={txReference}
              onChange={(e) => setTxReference(e.target.value)}
              error={txErrors.reference}
            />
            <SelectField
              label="Confirmation status"
              value={txConfirmationStatus}
              onValueChange={(v) =>
                setTxConfirmationStatus(v as "pending" | "confirmed")
              }
              options={[
                { value: "pending", label: "Pending confirmation" },
                { value: "confirmed", label: "Confirmed" },
              ]}
            />
          </div>

          <TextAreaField
            label="Description"
            rows={2}
            placeholder="Optional context (e.g. January deposit toward venue deposit)"
            value={txDescription}
            onChange={(e) => setTxDescription(e.target.value)}
            error={txErrors.description}
          />
        </form>
      </Modal>

      {/* Audited Archive Confirmation Dialog */}
      <ConfirmationDialog
        open={Boolean(archiveTarget)}
        onOpenChange={(open) => {
          if (!open) setArchiveTarget(null);
        }}
        title={
          archiveTarget
            ? `Archive "${archiveTarget.label}"?`
            : "Archive record?"
        }
        description="Important shared records cannot be silently hard-deleted by one participant."
        consequenceNote={
          archiveTarget?.isShared
            ? "Archiving marks this shared record inactive while preserving its history and recording an entry in your workspace activity log."
            : "Archiving removes this record from your active plans list."
        }
        confirmLabel="Archive record"
        tone="warning"
        onConfirm={handleConfirmArchive}
      />
    </div>
  );
}

interface SavingsGoalLedgerCardProps {
  goal: SavingsGoalPlanView;
  isCreator: boolean;
  avatars: AvatarGroupItem[];
  busyConfirmTxId: string | null;
  onRecordEntry: () => void;
  onConfirmTx: (txId: string) => void;
  onChangeVisibility: (next: VisibilityScope) => void;
  onArchive: () => void;
}

function SavingsGoalLedgerCard({
  goal,
  isCreator,
  avatars,
  busyConfirmTxId,
  onRecordEntry,
  onConfirmTx,
  onChangeVisibility,
  onArchive,
}: SavingsGoalLedgerCardProps) {
  const pct =
    goal.targetAmount > 0
      ? Math.max(
          0,
          Math.min(100, Math.round((goal.confirmedNetTotal / goal.targetAmount) * 100)),
        )
      : 0;

  return (
    <Card>
      <CardContent className="space-y-4 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant={goal.ownership === "shared" ? "primary" : "outline"}
              >
                {goal.ownership === "shared" ? "Shared fund" : "Personal fund"}
              </Badge>
              {goal.projectName ? (
                <Badge variant="accent">Project: {goal.projectName}</Badge>
              ) : null}
            </div>
            <h3 className="font-serif text-lg font-medium text-text-primary">
              {goal.name}
            </h3>
            {goal.description ? (
              <p className="text-sm text-text-secondary">{goal.description}</p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <AvatarGroup items={avatars} size="xs" showNames />
            <VisibilityControl
              value={goal.visibility}
              readOnly={!isCreator}
              onChange={onChangeVisibility}
            />
            <AppButton
              type="button"
              size="sm"
              variant="outline"
              leftIcon={<Receipt />}
              onClick={onRecordEntry}
            >
              Record entry
            </AppButton>
            <AppButton
              type="button"
              size="sm"
              variant="ghost"
              leftIcon={<Archive />}
              onClick={onArchive}
            >
              Archive
            </AppButton>
          </div>
        </div>

        {/* Confirmed vs Target summary */}
        <div className="space-y-2 rounded-lg border border-border bg-surface-subtle/50 p-3.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="text-xs text-text-secondary">
                Confirmed ledger balance (self-reported records)
              </p>
              <p className="text-base font-semibold tabular-nums text-text-primary">
                {goal.currency} {goal.confirmedNetTotal.toLocaleString()}{" "}
                <span className="text-xs font-normal text-text-secondary">
                  of {goal.currency} {goal.targetAmount.toLocaleString()} target
                </span>
              </p>
            </div>
            {goal.pendingContributionsTotal > 0 ? (
              <Badge variant="accent">
                +{goal.currency}{" "}
                {goal.pendingContributionsTotal.toLocaleString()} pending
                confirmation
              </Badge>
            ) : null}
          </div>
          <ProgressIndicator
            value={pct}
            label={`${goal.name} confirmed savings progress`}
            showValue
          />
          {goal.targetDate ? (
            <p className="type-caption text-text-muted">
              Target date: {goal.targetDate}
            </p>
          ) : null}
        </div>

        {/* Ledger transaction history */}
        <div className="space-y-2">
          <p className="text-xs font-medium text-text-secondary">
            Contribution, withdrawal &amp; adjustment history (
            {goal.transactions.length})
          </p>
          {goal.transactions.length === 0 ? (
            <p className="type-caption text-text-muted">
              No ledger entries recorded yet.
            </p>
          ) : (
            <ul className="divide-y divide-border rounded-lg border border-border">
              {goal.transactions.map((tx) => {
                const isWithdrawal = tx.entryType === "withdrawal";
                const sign = isWithdrawal ? "−" : "+";
                return (
                  <li
                    key={tx.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <Avatar
                        initials={tx.contributorInitials}
                        name={tx.contributorName}
                        size="xs"
                      />
                      <div>
                        <p className="font-medium text-text-primary">
                          {tx.contributorName} ·{" "}
                          <span className="capitalize">{tx.entryType}</span>
                        </p>
                        <p className="text-text-secondary">
                          {tx.transactionDate}
                          {tx.reference ? ` · Ref: ${tx.reference}` : ""}
                          {tx.description ? ` · ${tx.description}` : ""}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <span
                        className={cn(
                          "font-semibold tabular-nums",
                          isWithdrawal ? "text-accent" : "text-text-primary",
                        )}
                      >
                        {sign}
                        {goal.currency} {tx.amount.toLocaleString()}
                      </span>
                      {tx.confirmationStatus === "confirmed" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-success-subtle px-2 py-0.5 text-[11px] font-medium text-success">
                          <CheckCircle2 className="size-3" aria-hidden="true" />
                          Confirmed
                        </span>
                      ) : (
                        <AppButton
                          type="button"
                          size="sm"
                          variant="outline"
                          loading={busyConfirmTxId === tx.id}
                          onClick={() => onConfirmTx(tx.id)}
                        >
                          Confirm
                        </AppButton>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
