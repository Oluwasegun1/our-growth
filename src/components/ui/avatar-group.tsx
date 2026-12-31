"use client";

import * as React from "react";
import {
  Avatar,
  type AvatarSize,
  type AvatarTone,
} from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export interface AvatarGroupItem {
  id: string;
  name: string;
  src?: string | null;
  initials?: string;
  tone?: AvatarTone;
}

export interface AvatarGroupProps {
  items: readonly AvatarGroupItem[];
  /** Maximum avatars shown before collapsing remaining members into a `+N` counter. */
  max?: number;
  size?: Exclude<AvatarSize, "xl">;
  /** Accessible group label; defaults to listing member names (e.g. `"Shared between Ada and Tobi"`). */
  label?: string;
  /** Optional inline text summary beside the avatars (e.g. `"Ada & Tobi"`). */
  showNames?: boolean;
  /** Displays overlapping skeleton circles while workspace members load. */
  loading?: boolean;
  loadingCount?: number;
  disabled?: boolean;
  className?: string;
}

const GROUP_OVERLAP: Record<Exclude<AvatarSize, "xl">, string> = {
  xs: "-space-x-1.5",
  sm: "-space-x-2",
  md: "-space-x-2.5",
  lg: "-space-x-3",
};

const OVERFLOW_SIZE: Record<Exclude<AvatarSize, "xl">, string> = {
  xs: "size-6 text-[10px]",
  sm: "size-8 text-xs",
  md: "size-9 text-xs",
  lg: "size-11 text-xs",
};

function formatNamesSummary(names: readonly string[]): string {
  if (names.length === 0) return "";
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} & ${names[1]}`;
  return `${names[0]}, ${names[1]} +${names.length - 2}`;
}

export function AvatarGroup({
  items,
  max = 3,
  size = "sm",
  label,
  showNames = false,
  loading = false,
  loadingCount = 2,
  disabled = false,
  className,
}: AvatarGroupProps) {
  if (loading) {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label={label ?? "Loading participants"}
        className={cn("inline-flex items-center gap-2.5", className)}
      >
        <div className={cn("flex items-center", GROUP_OVERLAP[size])}>
          {Array.from({ length: loadingCount }).map((_, idx) => (
            <Skeleton
              key={idx}
              className={cn(
                "rounded-full ring-2 ring-surface",
                OVERFLOW_SIZE[size].split(" ")[0],
              )}
            />
          ))}
        </div>
        {showNames ? <Skeleton className="h-3.5 w-20" /> : null}
      </div>
    );
  }

  if (items.length === 0) {
    return null;
  }

  const safeMax = Math.max(1, max);
  const visibleItems = items.slice(0, safeMax);
  const hiddenItems = items.slice(safeMax);
  const allNames = items.map((item) => item.name);
  const computedLabel = label ?? `Participants: ${allNames.join(", ")}`;

  return (
    <div
      role="group"
      aria-label={computedLabel}
      aria-disabled={disabled || undefined}
      className={cn(
        "inline-flex items-center gap-2.5",
        disabled && "opacity-50",
        className,
      )}
    >
      <div className={cn("flex items-center", GROUP_OVERLAP[size])}>
        {visibleItems.map((item, index) => (
          <Avatar
            key={item.id}
            name={item.name}
            src={item.src}
            initials={item.initials}
            size={size}
            tone={item.tone ?? (index % 2 === 1 ? "accent" : "primary")}
            disabled={disabled}
            className="ring-2 ring-surface"
          />
        ))}
        {hiddenItems.length > 0 ? (
          <span
            title={hiddenItems.map((item) => item.name).join(", ")}
            aria-label={`${hiddenItems.length} more: ${hiddenItems
              .map((item) => item.name)
              .join(", ")}`}
            className={cn(
              "relative inline-flex shrink-0 items-center justify-center rounded-full border border-border bg-surface-subtle font-medium tabular-nums text-text-secondary ring-2 ring-surface",
              OVERFLOW_SIZE[size],
            )}
          >
            +{hiddenItems.length}
          </span>
        ) : null}
      </div>

      {showNames ? (
        <span className="truncate text-xs font-medium text-text-secondary">
          {formatNamesSummary(allNames)}
        </span>
      ) : null}
    </div>
  );
}
