import * as React from "react";
import { AlertCircle, RotateCw } from "lucide-react";
import { AppButton } from "@/components/ui/app-button";
import { cn } from "@/lib/utils";

export interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  retryLabel?: string;
  /** Shows a spinner on the retry button and prevents duplicate retry requests. */
  retrying?: boolean;
  /** Disables the retry action (e.g. while offline). */
  disabled?: boolean;
  secondaryAction?: React.ReactNode;
  compact?: boolean;
  className?: string;
}

export function ErrorState({
  title = "Something couldn't be loaded",
  description = "We ran into a temporary problem. Your notes are safe — please try again in a moment.",
  onRetry,
  retryLabel = "Try again",
  retrying = false,
  disabled = false,
  secondaryAction,
  compact = false,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      aria-live="assertive"
      className={cn(
        "flex flex-col items-start gap-3 rounded-lg border border-danger/30 bg-danger-subtle text-left",
        compact ? "px-4 py-3.5" : "p-5",
        className,
      )}
    >
      <div className="flex items-center gap-2.5 text-danger">
        <AlertCircle className="size-5 shrink-0" aria-hidden="true" />
        <h3 className="font-serif text-base font-medium text-text-primary">
          {title}
        </h3>
      </div>

      <p className="text-sm leading-relaxed text-text-secondary">
        {description}
      </p>

      {onRetry || secondaryAction ? (
        <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
          {onRetry ? (
            <AppButton
              variant="outline"
              size="sm"
              onClick={onRetry}
              loading={retrying}
              loadingText="Retrying…"
              disabled={disabled}
              leftIcon={<RotateCw className="size-3.5" />}
            >
              {retryLabel}
            </AppButton>
          ) : null}
          {secondaryAction}
        </div>
      ) : null}
    </div>
  );
}
