import * as React from "react";
import { PenLine } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { AppButton } from "@/components/ui/app-button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/shared/status-badge";
import { VisibilityControl } from "@/components/shared/visibility-control";
import { cn } from "@/lib/utils";
import type { ItemStatus, VisibilityScope } from "@/types/domain";

export interface ReviewSectionData {
  facts: readonly string[];
  reflection: string;
  lessons: readonly string[];
  nextPriorities: readonly string[];
}

export type ReviewSectionKey = keyof ReviewSectionData;

export interface ReviewSectionProps {
  periodLabel: string;
  eyebrow?: string;
  data?: ReviewSectionData;
  visibility?: VisibilityScope;
  status?: ItemStatus;
  /** Optional header action (e.g. `"Share review"` or `"Export"`). */
  headerAction?: React.ReactNode;
  /** Enables keyboard-accessible inline section editing callbacks. */
  onEditSection?: (section: ReviewSectionKey) => void;
  /** Renders a calm 4-part review skeleton while review data loads. */
  loading?: boolean;
  /** Disables edit actions when a review is archived or locked. */
  disabled?: boolean;
  className?: string;
}

const SECTIONS: readonly {
  key: ReviewSectionKey;
  number: string;
  title: string;
  subtitle: string;
  emptyText: string;
}[] = [
  {
    key: "facts",
    number: "01",
    title: "Facts",
    subtitle: "What actually happened",
    emptyText: "No factual highlights recorded for this period yet.",
  },
  {
    key: "reflection",
    number: "02",
    title: "Reflection",
    subtitle: "How it felt and what stood out",
    emptyText: "No reflection written yet.",
  },
  {
    key: "lessons",
    number: "03",
    title: "Lessons",
    subtitle: "What we noticed and want to remember",
    emptyText: "No lessons captured yet.",
  },
  {
    key: "nextPriorities",
    number: "04",
    title: "Next priorities",
    subtitle: "What deserves care in the coming week",
    emptyText: "No upcoming priorities chosen yet.",
  },
] as const;

export function ReviewSection({
  periodLabel,
  eyebrow = "Structured review",
  data,
  visibility,
  status,
  headerAction,
  onEditSection,
  loading = false,
  disabled = false,
  className,
}: ReviewSectionProps) {
  const headingId = React.useId();

  if (loading || !data) {
    return (
      <Card
        role="status"
        aria-busy="true"
        aria-label={`Loading ${periodLabel} review`}
        className={cn(className)}
      >
        <CardContent className="divide-y divide-border p-0">
          <div className="space-y-2 px-5 py-4">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-7 w-56 max-w-full" />
          </div>
          {SECTIONS.map((section) => (
            <div key={section.key} className="space-y-3 px-5 py-5">
              <div className="space-y-1.5">
                <Skeleton className="h-5 w-36" />
                <Skeleton className="h-3.5 w-52" />
              </div>
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      data-disabled={disabled || undefined}
      className={cn(disabled && "opacity-65", className)}
    >
      <section aria-labelledby={headingId}>
        <CardContent className="divide-y divide-border p-0">
          <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="type-caption uppercase tracking-wider text-text-muted">
                {eyebrow}
              </p>
              <h3 id={headingId} className="type-h2 mt-0.5 text-text-primary">
                {periodLabel}
              </h3>
            </div>

            {visibility || status || headerAction ? (
              <div className="flex flex-wrap items-center gap-2">
                {status ? (
                  <StatusBadge status={status} disabled={disabled} />
                ) : null}
                {visibility ? (
                  <VisibilityControl
                    value={visibility}
                    readOnly
                    disabled={disabled}
                  />
                ) : null}
                {headerAction}
              </div>
            ) : null}
          </div>

          {SECTIONS.map((section) => {
            const isReflection = section.key === "reflection";
            const items: readonly string[] =
              section.key === "reflection" ? [] : data[section.key];
            const reflectionText = data.reflection?.trim();

            return (
              <div key={section.key} className="space-y-2.5 px-5 py-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex items-baseline gap-2.5">
                    <span className="type-caption font-medium tabular-nums text-accent">
                      {section.number}
                    </span>
                    <div>
                      <h4 className="type-h3 text-text-primary">
                        {section.title}
                      </h4>
                      <p className="type-caption text-text-secondary">
                        {section.subtitle}
                      </p>
                    </div>
                  </div>

                  {onEditSection ? (
                    <AppButton
                      variant="ghost"
                      size="sm"
                      disabled={disabled}
                      aria-label={`Edit ${section.title} for ${periodLabel}`}
                      leftIcon={<PenLine className="size-3.5" />}
                      onClick={() => onEditSection(section.key)}
                    >
                      Edit
                    </AppButton>
                  ) : null}
                </div>

                {isReflection ? (
                  reflectionText ? (
                    <p className="type-editorial text-text-primary">
                      {reflectionText}
                    </p>
                  ) : (
                    <p className="text-sm italic text-text-muted">
                      {section.emptyText}
                    </p>
                  )
                ) : items.length > 0 ? (
                  <ul className="list-disc space-y-1.5 pl-4 text-sm leading-relaxed text-text-primary marker:text-border-strong">
                    {items.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm italic text-text-muted">
                    {section.emptyText}
                  </p>
                )}
              </div>
            );
          })}
        </CardContent>
      </section>
    </Card>
  );
}
