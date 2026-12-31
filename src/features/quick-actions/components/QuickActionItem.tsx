"use client";

import { ArrowUpRight, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { QuickActionDefinition } from "@/features/quick-actions/types/quick-actions";

export interface QuickActionItemProps {
  action: QuickActionDefinition;
  onSelect: (action: QuickActionDefinition) => void;
  compact?: boolean;
  className?: string;
}

export function QuickActionItem({
  action,
  onSelect,
  compact = false,
  className,
}: QuickActionItemProps) {
  const Icon = action.icon;
  const isPage = action.presentation === "page";
  const isUnavailable = action.availability === "unavailable";

  return (
    <button
      type="button"
      onClick={() => onSelect(action)}
      className={cn(
        "group flex w-full cursor-pointer items-center gap-3.5 rounded-lg border border-border bg-surface text-left transition-colors duration-[160ms] hover:border-border-strong hover:bg-surface-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        compact ? "min-h-12 px-3 py-2.5" : "min-h-14 px-3.5 py-3",
        isUnavailable && "opacity-80",
        className,
      )}
    >
      <span
        className={cn(
          "flex shrink-0 items-center justify-center rounded-md",
          compact ? "size-9" : "size-10",
          action.primary
            ? "bg-primary-subtle text-primary"
            : "bg-surface-subtle text-text-secondary group-hover:text-primary",
        )}
      >
        <Icon className="size-4" aria-hidden="true" />
      </span>

      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-text-primary">
            {action.title}
          </span>
          {isUnavailable ? (
            <Badge variant="outline" className="text-[10px]">
              Soon
            </Badge>
          ) : null}
        </span>
        <span className="block text-xs leading-snug text-text-secondary">
          {action.description}
        </span>
      </span>

      {isPage ? (
        <ArrowUpRight
          aria-hidden="true"
          className="size-4 shrink-0 text-text-muted transition-transform duration-[150ms] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
        />
      ) : (
        <ChevronRight
          aria-hidden="true"
          className="size-4 shrink-0 text-text-muted transition-transform duration-[150ms] group-hover:translate-x-0.5 group-hover:text-primary"
        />
      )}
    </button>
  );
}
