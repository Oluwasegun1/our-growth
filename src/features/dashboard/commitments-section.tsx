"use client";

import * as React from "react";
import { CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { CommitmentRow } from "@/components/shared/commitment-row";
import { EmptyState } from "@/components/shared/empty-state";
import { SectionHeader } from "@/components/shared/section-header";
import { ActivityCompletionIndicator } from "@/components/shared/progress-indicator";
import { updateCommitmentStatusAction } from "@/features/dashboard/actions";
import type { CommitmentPreview, CommitmentStatus } from "@/types/domain";

interface CommitmentsSectionProps {
  initialCommitments: readonly CommitmentPreview[];
}

export function CommitmentsSection({
  initialCommitments,
}: CommitmentsSectionProps) {
  const [pendingId, setPendingId] = React.useState<string | null>(null);
  const [, startTransition] = React.useTransition();
  const [items, applyOptimistic] = React.useOptimistic(
    initialCommitments,
    (
      current: readonly CommitmentPreview[],
      update: { id: string; status: CommitmentStatus },
    ) =>
      current.map((item) =>
        item.id === update.id ? { ...item, status: update.status } : item,
      ),
  );

  const completedCount = items.filter(
    (item) => item.status === "completed",
  ).length;

  function applyStatusChange(id: string, nextStatus: CommitmentStatus) {
    setPendingId(id);
    startTransition(async () => {
      applyOptimistic({ id, status: nextStatus });
      const result = await updateCommitmentStatusAction(id, nextStatus);
      setPendingId(null);

      if (!result.ok) {
        toast.error("Could not update commitment", {
          description: result.error ?? "Please try again.",
        });
      }
    });
  }

  function handleToggle(id: string) {
    const target = items.find((item) => item.id === id);
    if (!target) return;
    const nextStatus: CommitmentStatus =
      target.status === "completed" ? "pending" : "completed";
    applyStatusChange(id, nextStatus);
  }

  return (
    <section aria-labelledby="commitments-heading" className="space-y-3">
      <SectionHeader
        id="commitments-heading"
        title="Today's commitments"
        description={
          items.length > 0
            ? "Check off commitments as you move through the day."
            : undefined
        }
      />

      {items.length === 0 ? (
        <EmptyState
          size="sm"
          icon={<CheckCircle2 />}
          title="No commitments planned for today"
          description="Use the Add button to set an intentional commitment for today's focus."
        />
      ) : (
        <>
          <ActivityCompletionIndicator
            completed={completedCount}
            total={items.length}
          />
          <div className="space-y-2.5">
            {items.map((commitment) => (
              <CommitmentRow
                key={commitment.id}
                commitment={commitment}
                loading={pendingId === commitment.id}
                onToggle={handleToggle}
                onStatusChange={applyStatusChange}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
