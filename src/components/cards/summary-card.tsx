import * as React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface SummaryCardProps {
  label: string;
  value: string;
  context?: string;
  icon?: React.ReactNode;
  className?: string;
}

export function SummaryCard({
  label,
  value,
  context,
  icon,
  className,
}: SummaryCardProps) {
  return (
    <Card className={cn(className)}>
      <CardContent className="space-y-2 p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="type-caption font-medium text-text-secondary">
            {label}
          </span>
          {icon ? (
            <span className="text-text-muted" aria-hidden="true">
              {icon}
            </span>
          ) : null}
        </div>
        <p className="type-h2 tabular-nums text-text-primary">{value}</p>
        {context ? (
          <p className="type-caption text-text-secondary">{context}</p>
        ) : null}
      </CardContent>
    </Card>
  );
}
