import * as React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  /** Optional breadcrumb trail rendered above the heading. */
  breadcrumbs?: React.ReactNode;
  /** Optional back link for detail screens. */
  backHref?: string;
  backLabel?: string;
  /** Optional inline metadata (e.g. `VisibilityControl` or `AvatarGroup`) beside the title/eyebrow. */
  meta?: React.ReactNode;
  /** Primary/secondary page actions. */
  actions?: React.ReactNode;
  loading?: boolean;
  className?: string;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  breadcrumbs,
  backHref,
  backLabel = "Back",
  meta,
  actions,
  loading = false,
  className,
}: PageHeaderProps) {
  if (loading) {
    return (
      <header
        role="status"
        aria-busy="true"
        aria-label="Loading page header"
        className={cn(
          "flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between",
          className,
        )}
      >
        <div className="space-y-2">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-8 w-64 max-w-full" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
        <Skeleton className="h-11 w-32 rounded-md" />
      </header>
    );
  }

  return (
    <header
      className={cn(
        "flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
    >
      <div className="min-w-0 space-y-1.5">
        {breadcrumbs ? <div>{breadcrumbs}</div> : null}

        {backHref ? (
          <div>
            <Link
              href={backHref}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-md text-xs font-medium text-text-secondary transition-colors duration-[150ms] hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              <span>{backLabel}</span>
            </Link>
          </div>
        ) : null}

        {eyebrow || meta ? (
          <div className="flex flex-wrap items-center gap-2.5">
            {eyebrow ? (
              <p className="text-xs font-medium uppercase tracking-wider text-text-muted">
                {eyebrow}
              </p>
            ) : null}
            {meta}
          </div>
        ) : null}

        <h1 className="font-serif text-2xl font-medium tracking-tight text-text-primary sm:text-3xl">
          {title}
        </h1>

        {description ? (
          <p className="max-w-xl text-sm leading-relaxed text-text-secondary">
            {description}
          </p>
        ) : null}
      </div>

      {actions ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      ) : null}
    </header>
  );
}
