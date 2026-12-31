import * as React from "react";
import Link from "next/link";
import { CalendarDays, ChevronRight, Flag } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/shared/status-badge";
import { HealthChip } from "@/components/shared/health-chip";
import { ProgressIndicator } from "@/components/shared/progress-indicator";
import { VisibilityControl } from "@/components/shared/visibility-control";
import type { GoalPreview } from "@/types/domain";
import { cn } from "@/lib/utils";

export interface GoalCardProps {
  goal?: GoalPreview;
  /** Optional destination URL making the goal title keyboard-navigable to its detail screen. */
  href?: string;
  /** Optional selection handler when opening a goal in a detail sheet or modal. */
  onSelect?: (goalId: string) => void;
  /** Optional trailing action slot rendered in the card footer. */
  actions?: React.ReactNode;
  /** Renders a calm structured GoalCard skeleton while goal records load. */
  loading?: boolean;
  /** Disables navigation/selection and applies calm muted styling. */
  disabled?: boolean;
  className?: string;
}

export function GoalCard({
  goal,
  href,
  onSelect,
  actions,
  loading = false,
  disabled = false,
  className,
}: GoalCardProps) {
  const titleId = React.useId();

  if (loading || !goal) {
    return (
      <Card
        role="status"
        aria-busy="true"
        aria-label="Loading goal"
        className={cn("p-5 space-y-4", className)}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Skeleton className="h-5 w-20 rounded-full" />
            <Skeleton className="h-5 w-24 rounded-full" />
          </div>
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
        </div>
        <Skeleton className="h-2 w-full rounded-full" />
        <div className="flex items-center justify-between border-t border-border pt-3">
          <Skeleton className="h-3.5 w-28" />
          <Skeleton className="h-5 w-20 rounded-full" />
        </div>
      </Card>
    );
  }

  const isInteractive = Boolean((href || onSelect) && !disabled);
  const progressTone =
    goal.status === "completed"
      ? "done"
      : goal.health === "at_risk"
        ? "attention"
        : "primary";

  const titleNode =
    href && !disabled ? (
      <Link
        href={href}
        className="group inline-flex items-center gap-1.5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span className="underline-offset-4 group-hover:underline">
          {goal.title}
        </span>
        <ChevronRight
          className="size-4 shrink-0 text-text-muted transition-transform duration-[160ms] group-hover:translate-x-0.5 group-hover:text-primary"
          aria-hidden="true"
        />
      </Link>
    ) : onSelect ? (
      <button
        type="button"
        disabled={disabled}
        onClick={() => onSelect(goal.id)}
        className="group inline-flex items-center gap-1.5 rounded-sm text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed cursor-pointer"
      >
        <span className="underline-offset-4 group-hover:underline">
          {goal.title}
        </span>
        <ChevronRight
          className="size-4 shrink-0 text-text-muted transition-transform duration-[160ms] group-hover:translate-x-0.5 group-hover:text-primary"
          aria-hidden="true"
        />
      </button>
    ) : (
      goal.title
    );

  return (
    <Card
      data-disabled={disabled || undefined}
      className={cn(
        "transition-colors duration-[180ms]",
        isInteractive ? "hover:border-border-strong" : "hover:border-border-strong/80",
        disabled && "opacity-55",
        className,
      )}
    >
      <article aria-labelledby={titleId}>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="accent">{goal.domain}</Badge>
              <StatusBadge status={goal.status} disabled={disabled} />
            </div>
            <VisibilityControl
              value={goal.visibility}
              readOnly
              disabled={disabled}
            />
          </div>
          <CardTitle id={titleId} className="mt-2">
            {titleNode}
          </CardTitle>
          <p className="type-body text-text-secondary">{goal.summary}</p>
        </CardHeader>

        <CardContent className="space-y-3.5">
          {goal.nextMilestone ? (
            <div className="flex items-start gap-2 rounded-md bg-surface-subtle px-3 py-2 text-xs text-text-secondary">
              <Flag
                className="mt-0.5 size-3.5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span>
                <strong className="font-medium text-text-primary">
                  Next milestone:
                </strong>{" "}
                {goal.nextMilestone}
              </span>
            </div>
          ) : null}

          {typeof goal.progress === "number" ? (
            <ProgressIndicator
              value={goal.progress}
              label={goal.targetLabel}
              tone={progressTone}
              disabled={disabled}
            />
          ) : (
            <div className="flex items-center gap-1.5 text-xs text-text-secondary">
              <CalendarDays
                className="size-3.5 text-text-muted"
                aria-hidden="true"
              />
              <span>{goal.targetLabel}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-text-secondary">
            <span>{goal.ownerLabel}</span>
            <div className="flex items-center gap-2">
              <HealthChip health={goal.health} disabled={disabled} />
              {actions}
            </div>
          </div>
        </CardContent>
      </article>
    </Card>
  );
}
