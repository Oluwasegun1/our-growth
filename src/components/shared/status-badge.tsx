import * as React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Circle,
  CircleDashed,
  Clock,
  PauseCircle,
  XCircle,
} from "lucide-react";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { ItemStatus } from "@/types/domain";
import { cn } from "@/lib/utils";

const STATUS_META: Record<
  ItemStatus,
  {
    label: string;
    variant: BadgeProps["variant"];
    icon: typeof Circle;
  }
> = {
  not_started: {
    label: "Not started",
    variant: "outline",
    icon: CircleDashed,
  },
  planned: {
    label: "Planned",
    variant: "outline",
    icon: CircleDashed,
  },
  in_progress: {
    label: "In progress",
    variant: "primary",
    icon: Clock,
  },
  active: {
    label: "In progress",
    variant: "primary",
    icon: Clock,
  },
  paused: {
    label: "Paused",
    variant: "default",
    icon: PauseCircle,
  },
  completed: {
    label: "Completed",
    variant: "done",
    icon: CheckCircle2,
  },
  cancelled: {
    label: "Cancelled",
    variant: "outline",
    icon: XCircle,
  },
  on_track: {
    label: "On track",
    variant: "done",
    icon: CheckCircle2,
  },
  at_risk: {
    label: "At risk",
    variant: "attention",
    icon: AlertTriangle,
  },
  needs_attention: {
    label: "At risk",
    variant: "attention",
    icon: AlertTriangle,
  },
};

export interface StatusBadgeProps {
  status: ItemStatus;
  size?: "sm" | "md";
  loading?: boolean;
  disabled?: boolean;
  /** Accessible label override; defaults to `"Status: <label>"`. */
  ariaLabel?: string;
  className?: string;
}

export function StatusBadge({
  status,
  size = "md",
  loading = false,
  disabled = false,
  ariaLabel,
  className,
}: StatusBadgeProps) {
  if (loading) {
    return (
      <Skeleton
        role="status"
        aria-busy="true"
        aria-label="Loading status"
        className={cn("h-5 w-20 rounded-full", className)}
      />
    );
  }

  const { label, variant, icon: Icon } = STATUS_META[status];

  return (
    <Badge
      variant={variant}
      aria-label={ariaLabel ?? `Status: ${label}`}
      className={cn(
        size === "sm" && "px-2 py-0 text-[11px]",
        disabled && "opacity-55",
        className,
      )}
    >
      <Icon className="size-3 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </Badge>
  );
}
