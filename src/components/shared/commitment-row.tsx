"use client";

import * as React from "react";
import {
  CalendarClock,
  Check,
  CircleDashed,
  CircleDot,
  Clock,
  Forward,
  Hash,
  Loader2,
  Lock,
  MoreHorizontal,
  Repeat,
  Users,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import type { CommitmentPreview, CommitmentStatus } from "@/types/domain";

const STATUS_META: Record<
  CommitmentStatus,
  {
    label: string;
    badgeClass: string;
    icon: typeof Check;
  }
> = {
  pending: {
    label: "Pending",
    badgeClass: "bg-surface-subtle text-text-secondary",
    icon: Clock,
  },
  partial: {
    label: "Partial",
    badgeClass: "bg-warning-subtle text-warning",
    icon: CircleDot,
  },
  completed: {
    label: "Completed",
    badgeClass: "bg-success-subtle text-success",
    icon: Check,
  },
  skipped: {
    label: "Skipped",
    badgeClass: "bg-surface-subtle text-text-secondary",
    icon: Forward,
  },
  rescheduled: {
    label: "Rescheduled",
    badgeClass: "bg-primary-subtle text-primary",
    icon: CalendarClock,
  },
  unlogged: {
    label: "Unlogged",
    badgeClass: "bg-surface-subtle text-text-muted",
    icon: CircleDashed,
  },
};

export interface CommitmentRowProps {
  commitment: CommitmentPreview;
  onToggle?: (id: string) => void;
  onStatusChange?: (id: string, status: CommitmentStatus) => void;
  /** Displays an inline spinner in place of the checkbox while saving status changes. */
  loading?: boolean;
  /** Disables toggling and status menu interactions cleanly. */
  disabled?: boolean;
  className?: string;
}

export function CommitmentRow({
  commitment,
  onToggle,
  onStatusChange,
  loading = false,
  disabled = false,
  className,
}: CommitmentRowProps) {
  const isCompleted = commitment.status === "completed";
  const isPartial = commitment.status === "partial";
  const meta = STATUS_META[commitment.status];
  const StatusIcon = meta.icon;
  const isBlocked = disabled || loading;
  const canToggle = Boolean(onToggle || onStatusChange);

  return (
    <div
      aria-busy={loading || undefined}
      data-disabled={disabled || undefined}
      className={cn(
        "flex items-start gap-3 rounded-lg border border-border bg-surface px-3.5 py-3 transition-colors duration-[160ms]",
        isCompleted && "bg-surface-subtle/50",
        disabled && "opacity-55",
        className,
      )}
    >
      <button
        type="button"
        role="checkbox"
        disabled={isBlocked || !canToggle}
        aria-checked={isCompleted ? true : isPartial ? "mixed" : false}
        aria-label={`Mark "${commitment.title}" as ${
          isCompleted ? "pending" : "completed"
        }`}
        onClick={() => {
          if (isBlocked) return;
          if (onToggle) {
            onToggle(commitment.id);
          } else if (onStatusChange) {
            onStatusChange(
              commitment.id,
              isCompleted ? "pending" : "completed",
            );
          }
        }}
        className="mt-0.5 -m-2.5 flex size-11 shrink-0 items-center justify-center rounded-md focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed cursor-pointer"
      >
        {loading ? (
          <Loader2
            className="size-4 animate-spin text-primary"
            aria-hidden="true"
          />
        ) : (
          <span
            className={cn(
              "flex size-5 items-center justify-center rounded-full border transition-colors duration-[160ms]",
              isCompleted
                ? "border-success bg-success text-success-foreground"
                : isPartial
                  ? "border-warning bg-warning-subtle text-warning"
                  : "border-border-strong bg-surface text-transparent hover:border-primary",
            )}
          >
            {isPartial ? (
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-warning"
              />
            ) : (
              <Check className="size-3.5 stroke-[2.5]" aria-hidden="true" />
            )}
          </span>
        )}
      </button>

      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p
            className={cn(
              "text-sm font-medium leading-snug text-text-primary transition-colors duration-[160ms]",
              isCompleted && "text-text-secondary line-through",
            )}
          >
            {commitment.title}
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            {commitment.scheduleLabel ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-primary-subtle/75 px-2 py-0.5 text-[11px] font-medium text-primary">
                <Repeat className="size-2.5 shrink-0" aria-hidden="true" />
                <span>{commitment.scheduleLabel}</span>
              </span>
            ) : null}
            {commitment.timeLabel ? (
              <span className="shrink-0 text-xs tabular-nums text-text-secondary">
                {commitment.timeLabel}
              </span>
            ) : null}
            {commitment.status !== "pending" ? (
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
                  meta.badgeClass,
                )}
              >
                <StatusIcon className="size-3" aria-hidden="true" />
                <span>{meta.label}</span>
              </span>
            ) : null}
          </div>
        </div>

        {commitment.linkedGoalTitle ? (
          <p className="text-xs text-text-secondary">
            Goal:{" "}
            <span className="text-text-primary">
              {commitment.linkedGoalTitle}
            </span>
          </p>
        ) : null}

        {commitment.note ? (
          <p className="text-xs leading-relaxed text-text-secondary">
            {commitment.note}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center gap-2.5 pt-0.5 text-xs text-text-secondary">
          <span>{commitment.domain}</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            {commitment.visibility === "shared" ? (
              <>
                <Users className="size-3 text-primary" aria-hidden="true" />
                <span>Shared</span>
              </>
            ) : commitment.visibility === "counts_only" ? (
              <>
                <Hash className="size-3 text-accent" aria-hidden="true" />
                <span>Counts only</span>
              </>
            ) : (
              <>
                <Lock className="size-3" aria-hidden="true" />
                <span>Private</span>
              </>
            )}
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1.5">
            <Avatar
              initials={commitment.ownerInitials}
              name={`Owner ${commitment.ownerInitials}`}
              size="xs"
              disabled={disabled}
            />
            {commitment.responsibilityLabel ? (
              <span>{commitment.responsibilityLabel}</span>
            ) : null}
          </span>
        </div>
      </div>

      {onStatusChange ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              disabled={isBlocked}
              aria-label={`Change status for "${commitment.title}"`}
              className="-mr-2 -mt-1.5 inline-flex size-11 shrink-0 items-center justify-center rounded-md text-text-muted transition-colors duration-[150ms] hover:bg-surface-subtle hover:text-text-primary focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-45 cursor-pointer"
            >
              <MoreHorizontal className="size-4" aria-hidden="true" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Update status</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuRadioGroup
              value={commitment.status}
              onValueChange={(next) =>
                onStatusChange(commitment.id, next as CommitmentStatus)
              }
            >
              {(Object.keys(STATUS_META) as CommitmentStatus[]).map((key) => (
                <DropdownMenuRadioItem key={key} value={key}>
                  {STATUS_META[key].label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
    </div>
  );
}
