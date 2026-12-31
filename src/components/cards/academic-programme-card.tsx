import * as React from "react";
import { CalendarDays, GraduationCap } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { HealthChip } from "@/components/shared/health-chip";
import type { HealthState, ItemStatus } from "@/types/domain";
import { cn } from "@/lib/utils";

export interface AcademicProgrammeCardProps {
  programmeTitle: string;
  institution: string;
  deadlineLabel: string;
  nextDeliverable: string;
  status: ItemStatus;
  health: HealthState;
  className?: string;
}

export function AcademicProgrammeCard({
  programmeTitle,
  institution,
  deadlineLabel,
  nextDeliverable,
  status,
  health,
  className,
}: AcademicProgrammeCardProps) {
  return (
    <Card className={cn(className)}>
      <CardContent className="space-y-3.5 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <StatusBadge status={status} />
          <HealthChip health={health} />
        </div>

        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-md bg-primary-subtle text-primary"
          >
            <GraduationCap className="size-4" />
          </span>
          <div className="min-w-0 space-y-0.5">
            <h3 className="type-h3 text-text-primary">{programmeTitle}</h3>
            <p className="type-caption text-text-secondary">{institution}</p>
          </div>
        </div>

        <div className="space-y-1.5 border-t border-border pt-3 text-xs text-text-secondary">
          <p>
            <strong className="font-medium text-text-primary">
              Next deliverable:
            </strong>{" "}
            {nextDeliverable}
          </p>
          <p className="inline-flex items-center gap-1.5">
            <CalendarDays className="size-3.5 text-text-muted" aria-hidden="true" />
            <span>{deadlineLabel}</span>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
