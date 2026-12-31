"use client";

import * as React from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Loader2,
  X,
} from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"] as const;
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

interface CalendarDay {
  year: number;
  month: number; // 0-indexed
  day: number;
  iso: string;
  inCurrentMonth: boolean;
}

function toIsoDate(year: number, month: number, day: number): string {
  const m = String(month + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
}

function parseIsoDate(iso?: string): { year: number; month: number; day: number } | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split("-").map(Number);
  const check = new Date(y, m - 1, d);
  if (
    check.getFullYear() !== y ||
    check.getMonth() !== m - 1 ||
    check.getDate() !== d
  ) {
    return null;
  }
  return { year: y, month: m - 1, day: d };
}

function getTodayIso(): string {
  const now = new Date();
  return toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
}

function addDaysIso(iso: string, deltaDays: number): string {
  const parsed = parseIsoDate(iso);
  const base = parsed
    ? new Date(parsed.year, parsed.month, parsed.day)
    : new Date();
  base.setDate(base.getDate() + deltaDays);
  return toIsoDate(base.getFullYear(), base.getMonth(), base.getDate());
}

function addMonthsIso(iso: string, deltaMonths: number): string {
  const parsed = parseIsoDate(iso);
  const base = parsed
    ? new Date(parsed.year, parsed.month, 1)
    : new Date();
  const targetDay = parsed?.day ?? 1;
  base.setMonth(base.getMonth() + deltaMonths);
  const maxDay = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
  return toIsoDate(
    base.getFullYear(),
    base.getMonth(),
    Math.min(targetDay, maxDay),
  );
}

function formatDisplayDate(iso?: string): string | null {
  const parsed = parseIsoDate(iso);
  if (!parsed) return null;
  const date = new Date(parsed.year, parsed.month, parsed.day);
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function formatFullAccessibleDate(iso: string): string {
  const parsed = parseIsoDate(iso);
  if (!parsed) return iso;
  const date = new Date(parsed.year, parsed.month, parsed.day);
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function buildMonthGrid(year: number, month: number): CalendarDay[] {
  // Monday-first 6-week (42-cell) calendar grid
  const firstOfMonth = new Date(year, month, 1);
  const mondayOffset = (firstOfMonth.getDay() + 6) % 7;
  const startDate = new Date(year, month, 1 - mondayOffset);

  const cells: CalendarDay[] = [];
  for (let i = 0; i < 42; i += 1) {
    const d = new Date(
      startDate.getFullYear(),
      startDate.getMonth(),
      startDate.getDate() + i,
    );
    cells.push({
      year: d.getFullYear(),
      month: d.getMonth(),
      day: d.getDate(),
      iso: toIsoDate(d.getFullYear(), d.getMonth(), d.getDate()),
      inCurrentMonth: d.getMonth() === month && d.getFullYear() === year,
    });
  }
  return cells;
}

export interface DatePickerChangeEvent {
  target: { value: string; name?: string };
}

export interface DatePickerProps {
  id?: string;
  name?: string;
  /** Optional integrated label; can also be paired with an external `<FormField>` or `<Label htmlFor={id}>`. */
  label?: string;
  hideLabel?: boolean;
  /** Selected date in ISO `YYYY-MM-DD` format. */
  value?: string;
  defaultValue?: string;
  /** Preferred callback receiving the selected ISO `YYYY-MM-DD` string (or `""` when cleared). */
  onValueChange?: (isoDate: string) => void;
  /** Input-compatible change callback for seamless drop-in form usage. */
  onChange?: (event: DatePickerChangeEvent) => void;
  placeholder?: string;
  /** Minimum selectable ISO date (`YYYY-MM-DD`). */
  min?: string;
  /** Maximum selectable ISO date (`YYYY-MM-DD`). */
  max?: string;
  /** Allow clearing the selected date back to empty. */
  clearable?: boolean;
  helpText?: string;
  error?: string;
  hasError?: boolean;
  optional?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  loading?: boolean;
  "aria-label"?: string;
  "aria-describedby"?: string;
  className?: string;
  containerClassName?: string;
}

export function DatePicker({
  id,
  name,
  label,
  hideLabel = false,
  value,
  defaultValue = "",
  onValueChange,
  onChange,
  placeholder = "Select a date",
  min,
  max,
  clearable = false,
  helpText,
  error,
  hasError = false,
  optional = false,
  disabled = false,
  readOnly = false,
  loading = false,
  "aria-label": ariaLabel,
  "aria-describedby": externalDescribedBy,
  className,
  containerClassName,
}: DatePickerProps) {
  const generatedId = React.useId();
  const triggerId = id ?? generatedId;
  const popoverId = `${triggerId}-calendar`;
  const helpId = `${triggerId}-help`;
  const errorId = `${triggerId}-error`;
  const isError = Boolean(error) || hasError;
  const isInteractive = !disabled && !readOnly && !loading;

  const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue);
  const selectedIso = value !== undefined ? value : uncontrolledValue;

  const [open, setOpen] = React.useState(false);
  const todayIso = getTodayIso();

  const initialAnchor = parseIsoDate(selectedIso) ?? parseIsoDate(todayIso)!;
  const [viewYear, setViewYear] = React.useState(initialAnchor.year);
  const [viewMonth, setViewMonth] = React.useState(initialAnchor.month);
  const [focusedIso, setFocusedIso] = React.useState(
    selectedIso || todayIso,
  );

  const dayButtonRefs = React.useRef<Record<string, HTMLButtonElement | null>>({});

  function isDateOutOfRange(iso: string): boolean {
    if (min && iso < min) return true;
    if (max && iso > max) return true;
    return false;
  }

  function commitValue(nextIso: string) {
    if (value === undefined) {
      setUncontrolledValue(nextIso);
    }
    onValueChange?.(nextIso);
    onChange?.({ target: { value: nextIso, name } });
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!isInteractive && nextOpen) return;
    if (nextOpen) {
      const targetIso = selectedIso || todayIso;
      const parsed = parseIsoDate(targetIso) ?? parseIsoDate(todayIso)!;
      setViewYear(parsed.year);
      setViewMonth(parsed.month);
      setFocusedIso(targetIso);
    }
    setOpen(nextOpen);
  }

  function moveFocusToIso(nextIso: string) {
    const parsed = parseIsoDate(nextIso);
    if (!parsed) return;
    setViewYear(parsed.year);
    setViewMonth(parsed.month);
    setFocusedIso(nextIso);
    requestAnimationFrame(() => {
      dayButtonRefs.current[nextIso]?.focus();
    });
  }

  function shiftMonth(delta: number) {
    const nextDate = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(nextDate.getFullYear());
    setViewMonth(nextDate.getMonth());
    const nextFocus = addMonthsIso(focusedIso, delta);
    setFocusedIso(nextFocus);
  }

  function handleGridKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    switch (event.key) {
      case "ArrowLeft":
        event.preventDefault();
        moveFocusToIso(addDaysIso(focusedIso, -1));
        break;
      case "ArrowRight":
        event.preventDefault();
        moveFocusToIso(addDaysIso(focusedIso, 1));
        break;
      case "ArrowUp":
        event.preventDefault();
        moveFocusToIso(addDaysIso(focusedIso, -7));
        break;
      case "ArrowDown":
        event.preventDefault();
        moveFocusToIso(addDaysIso(focusedIso, 7));
        break;
      case "Home": {
        event.preventDefault();
        const parsed = parseIsoDate(focusedIso);
        if (parsed) {
          const d = new Date(parsed.year, parsed.month, parsed.day);
          const mondayDelta = -((d.getDay() + 6) % 7);
          moveFocusToIso(addDaysIso(focusedIso, mondayDelta));
        }
        break;
      }
      case "End": {
        event.preventDefault();
        const parsed = parseIsoDate(focusedIso);
        if (parsed) {
          const d = new Date(parsed.year, parsed.month, parsed.day);
          const sundayDelta = 6 - ((d.getDay() + 6) % 7);
          moveFocusToIso(addDaysIso(focusedIso, sundayDelta));
        }
        break;
      }
      case "PageUp":
        event.preventDefault();
        moveFocusToIso(addMonthsIso(focusedIso, -1));
        break;
      case "PageDown":
        event.preventDefault();
        moveFocusToIso(addMonthsIso(focusedIso, 1));
        break;
      default:
        break;
    }
  }

  const gridDays = React.useMemo(
    () => buildMonthGrid(viewYear, viewMonth),
    [viewYear, viewMonth],
  );

  const formattedDisplay = formatDisplayDate(selectedIso);
  const describedByParts = [
    externalDescribedBy,
    error ? errorId : helpText ? helpId : undefined,
  ].filter(Boolean);

  const triggerElement = (
    <div className="relative flex w-full items-center">
      {name ? <input type="hidden" name={name} value={selectedIso} /> : null}
      <Popover open={open} onOpenChange={handleOpenChange}>
        <PopoverTrigger asChild>
          <button
            id={triggerId}
            type="button"
            role="combobox"
            aria-expanded={open}
            aria-controls={popoverId}
            aria-haspopup="dialog"
            disabled={disabled}
            aria-label={ariaLabel}
            aria-invalid={isError || undefined}
            aria-busy={loading || undefined}
            aria-readonly={readOnly || undefined}
            aria-describedby={
              describedByParts.length > 0
                ? describedByParts.join(" ")
                : undefined
            }
            className={cn(
              "flex min-h-11 w-full items-center justify-between gap-2 rounded-md border border-border bg-surface px-3.5 py-2.5 text-left text-base transition-colors duration-[160ms] hover:border-border-strong focus-visible:border-primary focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring/30 disabled:cursor-not-allowed disabled:opacity-55",
              readOnly
                ? "cursor-default bg-surface-subtle text-text-secondary"
                : "cursor-pointer",
              !formattedDisplay && "text-text-muted",
              formattedDisplay && !readOnly && "text-text-primary",
              clearable && formattedDisplay && isInteractive && "pr-11",
              isError &&
                "border-danger focus-visible:border-danger focus-visible:outline-danger/25",
              className,
            )}
          >
            <span className="inline-flex min-w-0 items-center gap-2.5">
              {loading ? (
                <Loader2
                  className="size-4 shrink-0 animate-spin text-text-muted"
                  aria-hidden="true"
                />
              ) : (
                <CalendarDays
                  className="size-4 shrink-0 text-text-muted"
                  aria-hidden="true"
                />
              )}
              <span className="truncate">
                {formattedDisplay ?? placeholder}
              </span>
            </span>
          </button>
        </PopoverTrigger>

        <PopoverContent
          id={popoverId}
          align="start"
          className="w-[min(20rem,calc(100vw-2rem))] p-3.5"
        >
          <div className="space-y-3">
            {/* Month navigation header */}
            <div className="flex items-center justify-between gap-1">
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                aria-label="Previous month"
                className="inline-flex size-10 items-center justify-center rounded-md text-text-secondary transition-colors duration-[150ms] hover:bg-surface-subtle hover:text-text-primary focus-visible:outline-2 focus-visible:outline-ring cursor-pointer"
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
              </button>

              <p
                aria-live="polite"
                className="font-serif text-base font-medium text-text-primary"
              >
                {MONTH_NAMES[viewMonth]} {viewYear}
              </p>

              <button
                type="button"
                onClick={() => shiftMonth(1)}
                aria-label="Next month"
                className="inline-flex size-10 items-center justify-center rounded-md text-text-secondary transition-colors duration-[150ms] hover:bg-surface-subtle hover:text-text-primary focus-visible:outline-2 focus-visible:outline-ring cursor-pointer"
              >
                <ChevronRight className="size-4" aria-hidden="true" />
              </button>
            </div>

            {/* Weekday headers */}
            <div
              aria-hidden="true"
              className="grid grid-cols-7 text-center text-[11px] font-medium uppercase tracking-wider text-text-muted"
            >
              {WEEKDAYS.map((wd) => (
                <span key={wd} className="py-1">
                  {wd}
                </span>
              ))}
            </div>

            {/* Keyboard-navigable calendar grid */}
            <div
              role="grid"
              aria-label={`${MONTH_NAMES[viewMonth]} ${viewYear}`}
              onKeyDown={handleGridKeyDown}
              className="grid grid-cols-7 gap-1"
            >
              {gridDays.map((cell) => {
                const isSelected = cell.iso === selectedIso;
                const isToday = cell.iso === todayIso;
                const isFocused = cell.iso === focusedIso;
                const outOfRange = isDateOutOfRange(cell.iso);

                return (
                  <button
                    key={cell.iso}
                    ref={(el) => {
                      dayButtonRefs.current[cell.iso] = el;
                    }}
                    type="button"
                    role="gridcell"
                    tabIndex={isFocused ? 0 : -1}
                    disabled={outOfRange}
                    aria-selected={isSelected}
                    aria-current={isToday ? "date" : undefined}
                    aria-label={`${formatFullAccessibleDate(cell.iso)}${
                      isToday ? " (Today)" : ""
                    }`}
                    onFocus={() => setFocusedIso(cell.iso)}
                    onClick={() => {
                      if (outOfRange) return;
                      commitValue(cell.iso);
                      setOpen(false);
                    }}
                    className={cn(
                      "inline-flex size-9 items-center justify-center rounded-md text-xs font-medium tabular-nums transition-colors duration-[150ms] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring cursor-pointer disabled:pointer-events-none disabled:opacity-35",
                      isSelected
                        ? "bg-primary text-primary-foreground"
                        : isToday
                          ? "border border-primary/40 bg-primary-subtle/70 text-primary hover:bg-primary-subtle"
                          : cell.inCurrentMonth
                            ? "text-text-primary hover:bg-surface-subtle"
                            : "text-text-muted/65 hover:bg-surface-subtle",
                    )}
                  >
                    {cell.day}
                  </button>
                );
              })}
            </div>

            {/* Quick actions footer */}
            <div className="flex items-center justify-between border-t border-border pt-2.5">
              <button
                type="button"
                disabled={isDateOutOfRange(todayIso)}
                onClick={() => {
                  if (isDateOutOfRange(todayIso)) return;
                  commitValue(todayIso);
                  setOpen(false);
                }}
                className="inline-flex min-h-9 items-center rounded-md px-2.5 text-xs font-medium text-primary transition-colors duration-[150ms] hover:bg-primary-subtle focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-40 cursor-pointer"
              >
                Today
              </button>

              {selectedIso ? (
                <button
                  type="button"
                  onClick={() => {
                    commitValue("");
                    setOpen(false);
                  }}
                  className="inline-flex min-h-9 items-center rounded-md px-2.5 text-xs font-medium text-text-secondary transition-colors duration-[150ms] hover:bg-surface-subtle hover:text-text-primary focus-visible:outline-2 focus-visible:outline-ring cursor-pointer"
                >
                  Clear
                </button>
              ) : null}
            </div>
          </div>
        </PopoverContent>
      </Popover>

      {clearable && formattedDisplay && isInteractive ? (
        <button
          type="button"
          aria-label="Clear selected date"
          onClick={() => commitValue("")}
          className="absolute right-1.5 inline-flex size-9 items-center justify-center rounded-md text-text-muted transition-colors duration-[150ms] hover:bg-surface-subtle hover:text-text-primary focus-visible:outline-2 focus-visible:outline-ring cursor-pointer"
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );

  if (!label && !error && !helpText) {
    return triggerElement;
  }

  return (
    <div className={cn("space-y-1.5", containerClassName)}>
      {label ? (
        <div
          className={cn(
            "flex items-baseline justify-between gap-2",
            hideLabel && "sr-only",
          )}
        >
          <Label htmlFor={triggerId}>{label}</Label>
          {optional ? (
            <span className="type-caption text-text-muted">Optional</span>
          ) : null}
        </div>
      ) : null}

      {triggerElement}

      {error ? (
        <p id={errorId} role="alert" className="type-caption text-danger">
          {error}
        </p>
      ) : helpText ? (
        <p id={helpId} className="type-caption text-text-secondary">
          {helpText}
        </p>
      ) : null}
    </div>
  );
}
