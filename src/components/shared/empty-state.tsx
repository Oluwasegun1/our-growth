import * as React from "react";
import { AppButton } from "@/components/ui/app-button";
import { cn } from "@/lib/utils";

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  /** Custom action node (e.g. a `<Button>` or `<AppButton>`). */
  action?: React.ReactNode;
  /** Structured primary action label (used when `action` node is not passed). */
  actionLabel?: string;
  onAction?: () => void;
  actionLoading?: boolean;
  actionDisabled?: boolean;
  /** Optional secondary action node. */
  secondaryAction?: React.ReactNode;
  size?: "sm" | "md";
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  actionLabel,
  onAction,
  actionLoading = false,
  actionDisabled = false,
  secondaryAction,
  size = "md",
  className,
}: EmptyStateProps) {
  const titleId = React.useId();

  const renderedPrimaryAction =
    action ??
    (actionLabel && onAction ? (
      <AppButton
        variant="outline"
        onClick={onAction}
        loading={actionLoading}
        disabled={actionDisabled}
      >
        {actionLabel}
      </AppButton>
    ) : null);

  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        "flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-surface text-center",
        size === "sm" ? "px-4 py-7" : "px-6 py-10",
        className,
      )}
    >
      {icon ? (
        <div
          aria-hidden="true"
          className="mb-3 flex size-11 items-center justify-center rounded-full bg-surface-subtle text-text-secondary [&_svg]:size-5"
        >
          {icon}
        </div>
      ) : null}

      <h3
        id={titleId}
        className="font-serif text-lg font-medium text-text-primary"
      >
        {title}
      </h3>
      <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-text-secondary">
        {description}
      </p>

      {renderedPrimaryAction || secondaryAction ? (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          {renderedPrimaryAction}
          {secondaryAction}
        </div>
      ) : null}
    </section>
  );
}
