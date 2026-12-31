import * as React from "react";
import { Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export type LoadingStateVariant = "cards" | "list" | "inline" | "page";

export interface LoadingStateProps {
  /** Skeleton layout matching the content being loaded. */
  variant?: LoadingStateVariant;
  /** Number of skeleton items rendered for `"cards"` or `"list"` variants. */
  rows?: number;
  /** Accessible status announcement read by assistive technology. */
  label?: string;
  className?: string;
}

export function LoadingState({
  variant = "cards",
  rows = 3,
  label = "Loading content",
  className,
}: LoadingStateProps) {
  const safeRows = Math.max(1, rows);

  if (variant === "inline") {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-busy="true"
        className={cn(
          "inline-flex min-h-11 items-center gap-2.5 text-sm text-text-secondary",
          className,
        )}
      >
        <Loader2
          className="size-4 shrink-0 animate-spin text-primary"
          aria-hidden="true"
        />
        <span>{label}</span>
      </div>
    );
  }

  if (variant === "page") {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-busy="true"
        aria-label={label}
        className={cn("space-y-6", className)}
      >
        <div className="space-y-2 border-b border-border pb-5">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-8 w-3/5 max-w-sm" />
          <Skeleton className="h-4 w-4/5 max-w-md" />
        </div>
        <div className="space-y-3">
          {Array.from({ length: safeRows }).map((_, index) => (
            <div
              key={index}
              className="rounded-lg border border-border bg-surface p-4"
            >
              <div className="flex items-center justify-between gap-4">
                <Skeleton className="h-4 w-2/5" />
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
              <Skeleton className="mt-3 h-3.5 w-4/5" />
              <Skeleton className="mt-2.5 h-2 w-full rounded-full" />
            </div>
          ))}
        </div>
        <span className="sr-only">{label}</span>
      </div>
    );
  }

  if (variant === "list") {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-busy="true"
        aria-label={label}
        className={cn("flex flex-col gap-2.5", className)}
      >
        {Array.from({ length: safeRows }).map((_, index) => (
          <div
            key={index}
            className="flex items-center gap-3 rounded-lg border border-border bg-surface px-3.5 py-3"
          >
            <Skeleton className="size-5 shrink-0 rounded-full" />
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-4 w-3/5" />
              <Skeleton className="h-3 w-2/5" />
            </div>
            <Skeleton className="h-5 w-14 shrink-0 rounded-full" />
          </div>
        ))}
        <span className="sr-only">{label}</span>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={label}
      className={cn("flex flex-col gap-3", className)}
    >
      {Array.from({ length: safeRows }).map((_, index) => (
        <div
          key={index}
          className="rounded-lg border border-border bg-surface p-4"
        >
          <div className="flex items-center justify-between gap-4">
            <Skeleton className="h-4 w-2/5" />
            <Skeleton className="h-5 w-16 rounded-full" />
          </div>
          <Skeleton className="mt-3 h-3.5 w-4/5" />
          <Skeleton className="mt-2 h-2 w-full rounded-full" />
        </div>
      ))}
      <span className="sr-only">{label}</span>
    </div>
  );
}
