"use client";

import * as React from "react";
import { Hash, Loader2, Lock, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import type { VisibilityScope } from "@/types/domain";

export const VISIBILITY_OPTIONS: readonly {
  value: VisibilityScope;
  label: string;
  summary: string;
  icon: typeof Lock;
}[] = [
  {
    value: "private",
    label: "Private",
    summary: "Private: your partner cannot see this record.",
    icon: Lock,
  },
  {
    value: "counts_only",
    label: "Counts only",
    summary:
      "Counts only: your partner can see category counts, not the content.",
    icon: Hash,
  },
  {
    value: "shared",
    label: "Shared",
    summary: "Shared: your partner can view this record in your notebook.",
    icon: Users,
  },
] as const;

export interface VisibilityControlProps {
  value: VisibilityScope;
  onChange?: (value: VisibilityScope) => void;
  /** Accessible group label for the three-tier privacy selector. */
  label?: string;
  /** Visually displays the label above the control when set. */
  showLabel?: boolean;
  readOnly?: boolean;
  showDescription?: boolean;
  disabled?: boolean;
  /** Shows a subtle saving spinner and locks interaction while an update is persisted. */
  loading?: boolean;
  className?: string;
}

export function VisibilityControl({
  value,
  onChange,
  label = "Visibility scope",
  showLabel = false,
  readOnly = false,
  showDescription = true,
  disabled = false,
  loading = false,
  className,
}: VisibilityControlProps) {
  const descriptionId = React.useId();
  const optionRefs = React.useRef<(HTMLButtonElement | null)[]>([]);

  const currentIndex = Math.max(
    0,
    VISIBILITY_OPTIONS.findIndex((item) => item.value === value),
  );
  const current = VISIBILITY_OPTIONS[currentIndex] ?? VISIBILITY_OPTIONS[0];
  const CurrentIcon = current.icon;
  const isBlocked = disabled || loading;

  if (readOnly || !onChange) {
    return (
      <span
        title={current.summary}
        aria-label={`Visibility: ${current.label}. ${current.summary}`}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-subtle px-2.5 py-0.5 text-xs font-medium text-text-secondary",
          disabled && "opacity-55",
          className,
        )}
      >
        <CurrentIcon
          className={cn(
            "size-3.5 shrink-0",
            value === "shared"
              ? "text-primary"
              : value === "counts_only"
                ? "text-accent"
                : "text-text-secondary",
          )}
          aria-hidden="true"
        />
        <span>{current.label}</span>
      </span>
    );
  }

  function selectByIndex(nextIndex: number) {
    if (isBlocked || !onChange) return;
    const bounded =
      (nextIndex + VISIBILITY_OPTIONS.length) % VISIBILITY_OPTIONS.length;
    const targetOption = VISIBILITY_OPTIONS[bounded];
    onChange(targetOption.value);
    optionRefs.current[bounded]?.focus();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (isBlocked) return;
    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown":
        event.preventDefault();
        selectByIndex(currentIndex + 1);
        break;
      case "ArrowLeft":
      case "ArrowUp":
        event.preventDefault();
        selectByIndex(currentIndex - 1);
        break;
      case "Home":
        event.preventDefault();
        selectByIndex(0);
        break;
      case "End":
        event.preventDefault();
        selectByIndex(VISIBILITY_OPTIONS.length - 1);
        break;
      default:
        break;
    }
  }

  return (
    <div className={cn("space-y-2", className)}>
      {showLabel ? (
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-medium text-text-primary">{label}</span>
          {loading ? (
            <span className="inline-flex items-center gap-1 type-caption text-text-muted">
              <Loader2 className="size-3 animate-spin" aria-hidden="true" />
              <span>Updating…</span>
            </span>
          ) : null}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <div
          role="radiogroup"
          aria-label={label}
          aria-busy={loading || undefined}
          aria-disabled={isBlocked || undefined}
          aria-describedby={showDescription ? descriptionId : undefined}
          onKeyDown={handleKeyDown}
          className={cn(
            "grid w-full grid-cols-3 items-center gap-1 rounded-md border border-border bg-surface-subtle p-1 sm:inline-flex sm:w-auto",
            isBlocked && "opacity-60",
          )}
        >
          {VISIBILITY_OPTIONS.map((option, index) => {
            const Icon = option.icon;
            const selected = option.value === value;
            return (
              <button
                key={option.value}
                ref={(el) => {
                  optionRefs.current[index] = el;
                }}
                type="button"
                role="radio"
                tabIndex={selected ? 0 : -1}
                disabled={isBlocked}
                aria-checked={selected}
                onClick={() => onChange(option.value)}
                className={cn(
                  "inline-flex min-h-9 items-center justify-center gap-1.5 rounded-sm px-2.5 text-xs font-medium transition-colors duration-[160ms] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring disabled:cursor-not-allowed sm:px-3 cursor-pointer",
                  selected
                    ? "bg-surface text-text-primary shadow-xs"
                    : "text-text-secondary hover:text-text-primary",
                )}
              >
                <Icon
                  className={cn(
                    "size-3.5 shrink-0",
                    selected && option.value === "shared" && "text-primary",
                    selected && option.value === "counts_only" && "text-accent",
                  )}
                  aria-hidden="true"
                />
                <span className="truncate">{option.label}</span>
              </button>
            );
          })}
        </div>

        {!showLabel && loading ? (
          <Loader2
            className="size-4 shrink-0 animate-spin text-text-muted"
            aria-hidden="true"
          />
        ) : null}
      </div>

      {showDescription ? (
        <p id={descriptionId} className="type-caption text-text-secondary">
          {current.summary}
        </p>
      ) : null}
    </div>
  );
}
