import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ProgressIndicatorProps {
  value: number;
  label?: string;
  /** Human-readable progress summary for assistive technology (e.g. `"3 of 6 books completed"`). */
  valueText?: string;
  showValue?: boolean;
  tone?: "primary" | "done" | "accent" | "attention";
  size?: "sm" | "md";
  /** Renders an indeterminate loading state (`aria-busy`, omits `aria-valuenow`). */
  loading?: boolean;
  disabled?: boolean;
  className?: string;
}

const TONE_CLASSES: Record<
  NonNullable<ProgressIndicatorProps["tone"]>,
  string
> = {
  primary: "bg-primary",
  done: "bg-success",
  accent: "bg-accent",
  attention: "bg-warning",
};

export function ProgressIndicator({
  value,
  label,
  valueText,
  showValue = true,
  tone = "primary",
  size = "md",
  loading = false,
  disabled = false,
  className,
}: ProgressIndicatorProps) {
  const labelId = React.useId();
  const clamped = Math.max(0, Math.min(100, Math.round(value)));

  return (
    <div
      className={cn("space-y-1.5", disabled && "opacity-55", className)}
    >
      {label || showValue ? (
        <div className="flex items-center justify-between gap-2 text-xs">
          {label ? (
            <span id={labelId} className="text-text-secondary">
              {label}
            </span>
          ) : (
            <span />
          )}
          {showValue ? (
            <span className="font-medium tabular-nums text-text-primary">
              {loading ? "…" : valueText ?? `${clamped}%`}
            </span>
          ) : null}
        </div>
      ) : null}
      <div
        role="progressbar"
        aria-valuenow={loading ? undefined : clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuetext={loading ? "Loading progress" : valueText}
        aria-busy={loading || undefined}
        aria-labelledby={label ? labelId : undefined}
        aria-label={label ? undefined : "Progress"}
        className={cn(
          "w-full overflow-hidden rounded-full bg-surface-subtle",
          size === "sm" ? "h-1.5" : "h-2",
        )}
      >
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-[220ms] ease-out",
            TONE_CLASSES[tone],
            loading && "w-2/5 animate-pulse",
          )}
          style={loading ? undefined : { width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}

export interface CircularProgressProps {
  value: number;
  size?: number;
  strokeWidth?: number;
  label: string;
  tone?: "primary" | "done" | "accent";
  loading?: boolean;
  disabled?: boolean;
  className?: string;
}

export function CircularProgress({
  value,
  size = 52,
  strokeWidth = 4.5,
  label,
  tone = "primary",
  loading = false,
  disabled = false,
  className,
}: CircularProgressProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - ((loading ? 35 : clamped) / 100) * circumference;

  const strokeClass =
    tone === "done"
      ? "stroke-success"
      : tone === "accent"
        ? "stroke-accent"
        : "stroke-primary";

  return (
    <div
      role="progressbar"
      aria-valuenow={loading ? undefined : clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-busy={loading || undefined}
      aria-label={label}
      className={cn(
        "relative inline-flex items-center justify-center",
        disabled && "opacity-55",
        className,
      )}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        className={cn("-rotate-90", loading && "animate-spin")}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          className="stroke-surface-subtle"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className={cn("transition-[stroke-dashoffset] duration-[220ms]", strokeClass)}
        />
      </svg>
      {!loading ? (
        <span className="absolute text-xs font-medium tabular-nums text-text-primary">
          {clamped}%
        </span>
      ) : null}
    </div>
  );
}

export interface MilestoneStep {
  id: string;
  label: string;
  completed: boolean;
}

export interface MilestoneProgressProps {
  milestones: readonly MilestoneStep[];
  disabled?: boolean;
  className?: string;
}

export function MilestoneProgress({
  milestones,
  disabled = false,
  className,
}: MilestoneProgressProps) {
  const completedCount = milestones.filter((m) => m.completed).length;

  return (
    <div className={cn("space-y-2.5", disabled && "opacity-55", className)}>
      <div className="flex items-center justify-between text-xs text-text-secondary">
        <span>Milestones</span>
        <span className="tabular-nums font-medium text-text-primary">
          {completedCount} of {milestones.length} reached
        </span>
      </div>
      <ol className="space-y-2">
        {milestones.map((step) => (
          <li key={step.id} className="flex items-center gap-2.5 text-sm">
            <span
              aria-hidden="true"
              className={cn(
                "flex size-5 shrink-0 items-center justify-center rounded-full border",
                step.completed
                  ? "border-success bg-success text-success-foreground"
                  : "border-border-strong bg-surface text-transparent",
              )}
            >
              <Check className="size-3 stroke-[2.5]" />
            </span>
            <span
              className={cn(
                step.completed
                  ? "text-text-secondary line-through"
                  : "text-text-primary",
              )}
            >
              {step.label}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export interface ActivityCompletionIndicatorProps {
  completed: number;
  total: number;
  label?: string;
  disabled?: boolean;
  className?: string;
}

export function ActivityCompletionIndicator({
  completed,
  total,
  label = "commitments completed",
  disabled = false,
  className,
}: ActivityCompletionIndicatorProps) {
  const safeTotal = Math.max(0, total);
  const safeCompleted = Math.max(0, Math.min(safeTotal, completed));

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-3",
        disabled && "opacity-55",
        className,
      )}
    >
      <div className="flex items-center gap-1" aria-hidden="true">
        {Array.from({ length: safeTotal }).map((_, index) => (
          <span
            key={index}
            className={cn(
              "h-2 w-4 rounded-full transition-colors duration-[180ms]",
              index < safeCompleted
                ? "bg-success"
                : "border border-border bg-surface-subtle",
            )}
          />
        ))}
      </div>
      <span className="type-caption tabular-nums text-text-secondary">
        <strong className="font-medium text-text-primary">
          {safeCompleted} of {safeTotal}
        </strong>{" "}
        {label}
      </span>
    </div>
  );
}
