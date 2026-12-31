import * as React from "react";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { HealthState } from "@/types/domain";

const HEALTH_META: Record<
  HealthState,
  {
    label: string;
    icon: typeof CheckCircle2;
    chipClass: string;
  }
> = {
  on_track: {
    label: "On track",
    icon: CheckCircle2,
    chipClass: "bg-success-subtle text-success",
  },
  at_risk: {
    label: "At risk",
    icon: AlertTriangle,
    chipClass: "bg-warning-subtle text-warning",
  },
};

export interface HealthChipProps {
  health: HealthState;
  loading?: boolean;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
}

export function HealthChip({
  health,
  loading = false,
  disabled = false,
  ariaLabel,
  className,
}: HealthChipProps) {
  if (loading) {
    return (
      <Skeleton
        role="status"
        aria-busy="true"
        aria-label="Loading health status"
        className={cn("h-5 w-20 rounded-full", className)}
      />
    );
  }

  const { label, icon: Icon, chipClass } = HEALTH_META[health];
  return (
    <span
      aria-label={ariaLabel ?? `Pace: ${label}`}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
        chipClass,
        disabled && "opacity-55",
        className,
      )}
    >
      <Icon className="size-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
