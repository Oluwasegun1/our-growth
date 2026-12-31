import * as React from "react";
import { CalendarDays, Clock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/shared/status-badge";
import { VisibilityControl } from "@/components/shared/visibility-control";
import type { GoalDomain, ItemStatus, VisibilityScope } from "@/types/domain";
import { cn } from "@/lib/utils";

export interface ActivityCardProps {
  title: string;
  domain: GoalDomain;
  dateLabel: string;
  timeLabel?: string;
  linkedGoal?: string;
  status?: ItemStatus;
  visibility: VisibilityScope;
  className?: string;
}

export function ActivityCard({
  title,
  domain,
  dateLabel,
  timeLabel,
  linkedGoal,
  status,
  visibility,
  className,
}: ActivityCardProps) {
  return (
    <Card className={cn(className)}>
      <CardContent className="space-y-3 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="accent">{domain}</Badge>
            {status ? <StatusBadge status={status} /> : null}
          </div>
          <VisibilityControl value={visibility} readOnly />
        </div>

        <div className="space-y-1">
          <h3 className="type-h3 text-text-primary">{title}</h3>
          {linkedGoal ? (
            <p className="type-caption text-text-secondary">
              Linked to: <span className="text-text-primary">{linkedGoal}</span>
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-text-secondary">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="size-3.5 text-text-muted" aria-hidden="true" />
            <span>{dateLabel}</span>
          </span>
          {timeLabel ? (
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Clock className="size-3.5 text-text-muted" aria-hidden="true" />
              <span>{timeLabel}</span>
            </span>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
