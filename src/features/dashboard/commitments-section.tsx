"use client";

import * as React from "react";
import { CommitmentRow } from "@/components/shared/commitment-row";
import { SectionHeader } from "@/components/shared/section-header";
import { ActivityCompletionIndicator } from "@/components/shared/progress-indicator";
import type { CommitmentPreview, CommitmentStatus } from "@/types/domain";

interface CommitmentsSectionProps {
  initialCommitments: readonly CommitmentPreview[];
}

export function CommitmentsSection({
  initialCommitments,
}: CommitmentsSectionProps) {
  const [items, setItems] = React.useState<CommitmentPreview[]>(() => [
    ...initialCommitments,
  ]);

  const completedCount = items.filter(
    (item) => item.status === "completed",
  ).length;

  function handleToggle(id: string) {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: item.status === "completed" ? "pending" : "completed",
            }
          : item,
      ),
    );
  }

  function handleStatusChange(id: string, status: CommitmentStatus) {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status } : item)),
    );
  }

  return (
    <section aria-labelledby="commitments-heading" className="space-y-3">
      <SectionHeader
        title="Today's commitments"
        description="Toggle or update status to preview the check-in interaction (local state only)."
      />
      <ActivityCompletionIndicator
        completed={completedCount}
        total={items.length}
      />
      <div className="space-y-2.5" id="commitments-heading">
        {items.map((commitment) => (
          <CommitmentRow
            key={commitment.id}
            commitment={commitment}
            onToggle={handleToggle}
            onStatusChange={handleStatusChange}
          />
        ))}
      </div>
    </section>
  );
}
