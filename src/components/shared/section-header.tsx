import * as React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export interface SectionHeaderProps {
  /** Optional anchor ID so parent `<section aria-labelledby={id}>` landmarks can reference the heading. */
  id?: string;
  eyebrow?: string;
  title: string;
  description?: string;
  /** Optional badge or count pill rendered beside the title. */
  badge?: React.ReactNode;
  /** Optional trailing action button or link. */
  action?: React.ReactNode;
  headingLevel?: "h2" | "h3";
  loading?: boolean;
  className?: string;
}

export function SectionHeader({
  id,
  eyebrow,
  title,
  description,
  badge,
  action,
  headingLevel = "h2",
  loading = false,
  className,
}: SectionHeaderProps) {
  if (loading) {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label="Loading section header"
        className={cn(
          "flex flex-wrap items-baseline justify-between gap-2",
          className,
        )}
      >
        <div className="space-y-1.5">
          <Skeleton className="h-5 w-44" />
          <Skeleton className="h-3.5 w-64 max-w-full" />
        </div>
        <Skeleton className="h-9 w-24 rounded-md" />
      </div>
    );
  }

  const HeadingTag = headingLevel;

  return (
    <div
      className={cn(
        "flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
    >
      <div className="min-w-0 space-y-0.5">
        {eyebrow ? (
          <p className="text-[11px] font-medium uppercase tracking-wider text-text-muted">
            {eyebrow}
          </p>
        ) : null}
        <div className="flex flex-wrap items-center gap-2">
          <HeadingTag
            id={id}
            className="font-serif text-xl font-medium text-text-primary"
          >
            {title}
          </HeadingTag>
          {badge}
        </div>
        {description ? (
          <p className="text-sm leading-relaxed text-text-secondary">
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
