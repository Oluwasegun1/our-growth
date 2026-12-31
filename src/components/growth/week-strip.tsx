"use client";

import * as React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { WeekDaySummary } from "@/types/domain";

export interface WeekStripProps {
  days: readonly WeekDaySummary[];
  /** Selected day index when used as an interactive day switcher. */
  selectedIndex?: number;
  /** Callback enabling keyboard-navigable day selection across the week. */
  onSelectDay?: (day: WeekDaySummary, index: number) => void;
  /** Accessible group label describing the week strip. */
  label?: string;
  /** Renders a calm 7-column skeleton strip while week summaries load. */
  loading?: boolean;
  /** Disables day selection across the entire strip. */
  disabled?: boolean;
  className?: string;
}

/**
 * Calm seven-day rhythm strip.
 * Intentionally avoids streak flames, failure states, red gaps, or competitive scores.
 * Supports both read-only rhythm display and keyboard-navigable day selection.
 */
export function WeekStrip({
  days,
  selectedIndex,
  onSelectDay,
  label = "Seven-day rhythm overview",
  loading = false,
  disabled = false,
  className,
}: WeekStripProps) {
  const cellRefs = React.useRef<(HTMLButtonElement | null)[]>([]);

  if (loading) {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label="Loading seven-day rhythm"
        className={cn(
          "grid grid-cols-7 gap-1 rounded-lg border border-border bg-surface p-2 sm:gap-2 sm:p-3",
          className,
        )}
      >
        {Array.from({ length: 7 }).map((_, idx) => (
          <div
            key={idx}
            className="flex min-h-14 flex-col items-center justify-center gap-1.5 rounded-md px-1 py-2"
          >
            <Skeleton className="h-2.5 w-6" />
            <Skeleton className="h-4 w-5" />
            <Skeleton className="size-2 rounded-full" />
          </div>
        ))}
      </div>
    );
  }

  const isInteractive = Boolean(onSelectDay);
  const activeTabStopIndex = (() => {
    if (
      selectedIndex !== undefined &&
      days[selectedIndex] &&
      !days[selectedIndex].disabled
    ) {
      return selectedIndex;
    }
    const todayIdx = days.findIndex((d) => d.isToday && !d.disabled);
    if (todayIdx >= 0) return todayIdx;
    const firstEnabled = days.findIndex((d) => !d.disabled);
    return firstEnabled >= 0 ? firstEnabled : 0;
  })();

  function focusEnabledIndex(startIndex: number, step: 1 | -1) {
    if (days.length === 0) return;
    let idx = startIndex;
    for (let attempts = 0; attempts < days.length; attempts += 1) {
      idx = (idx + step + days.length) % days.length;
      if (!days[idx]?.disabled) {
        cellRefs.current[idx]?.focus();
        onSelectDay?.(days[idx], idx);
        return;
      }
    }
  }

  function handleKeyDown(
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    if (disabled || !onSelectDay) return;
    switch (event.key) {
      case "ArrowRight":
        event.preventDefault();
        focusEnabledIndex(index, 1);
        break;
      case "ArrowLeft":
        event.preventDefault();
        focusEnabledIndex(index, -1);
        break;
      case "Home":
        event.preventDefault();
        focusEnabledIndex(days.length - 1, 1);
        break;
      case "End":
        event.preventDefault();
        focusEnabledIndex(0, -1);
        break;
      default:
        break;
    }
  }

  return (
    <div
      role={isInteractive ? "radiogroup" : "group"}
      aria-label={label}
      aria-disabled={disabled || undefined}
      className={cn(
        "grid grid-cols-7 gap-1 rounded-lg border border-border bg-surface p-2 sm:gap-2 sm:p-3",
        disabled && "opacity-55",
        className,
      )}
    >
      {days.map((day, index) => {
        const hasActivity = day.completedCount > 0;
        const allPlannedDone =
          day.plannedCount > 0 && day.completedCount >= day.plannedCount;
        const isSelected = selectedIndex === index;
        const isDayDisabled = Boolean(disabled || day.disabled);

        const dayAccessibleSummary = [
          `${day.dayLabel} ${day.dateNumber}`,
          day.isToday ? "Today" : null,
          `${day.completedCount} of ${day.plannedCount} commitments logged`,
          day.hasSharedReflection ? "shared reflection recorded" : null,
        ]
          .filter(Boolean)
          .join(", ");

        const cellVisuals = (
          <>
            <span className="text-[11px] font-medium uppercase tracking-wide text-text-secondary">
              {day.dayLabel}
            </span>
            <span
              className={cn(
                "text-sm font-medium tabular-nums",
                isSelected || day.isToday
                  ? "text-primary"
                  : "text-text-primary",
              )}
            >
              {day.dateNumber}
            </span>
            <span className="inline-flex items-center gap-1" aria-hidden="true">
              <span
                className={cn(
                  "size-2 rounded-full",
                  allPlannedDone
                    ? "bg-success"
                    : hasActivity
                      ? "bg-primary/65"
                      : "bg-border-strong/70",
                )}
              />
              {day.hasSharedReflection ? (
                <span className="size-1.5 rounded-full bg-accent" />
              ) : null}
            </span>
          </>
        );

        const sharedCellClass = cn(
          "flex min-h-14 flex-col items-center justify-center gap-1 rounded-md px-1 py-2 text-center transition-colors duration-[160ms]",
          isSelected
            ? "border border-primary bg-primary-subtle"
            : day.isToday
              ? "border border-primary/30 bg-primary-subtle/65"
              : "border border-transparent",
        );

        if (isInteractive) {
          return (
            <button
              key={`${day.dayLabel}-${day.dateNumber}`}
              ref={(el) => {
                cellRefs.current[index] = el;
              }}
              type="button"
              role="radio"
              tabIndex={index === activeTabStopIndex && !isDayDisabled ? 0 : -1}
              disabled={isDayDisabled}
              aria-checked={isSelected}
              aria-current={day.isToday ? "date" : undefined}
              aria-label={dayAccessibleSummary}
              onKeyDown={(event) => handleKeyDown(event, index)}
              onClick={() => {
                if (!isDayDisabled) {
                  onSelectDay?.(day, index);
                }
              }}
              className={cn(
                sharedCellClass,
                "hover:bg-surface-subtle focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-45 cursor-pointer",
              )}
            >
              {cellVisuals}
            </button>
          );
        }

        return (
          <div
            key={`${day.dayLabel}-${day.dateNumber}`}
            aria-current={day.isToday ? "date" : undefined}
            aria-label={dayAccessibleSummary}
            className={cn(sharedCellClass, day.disabled && "opacity-45")}
          >
            {cellVisuals}
          </div>
        );
      })}
    </div>
  );
}
