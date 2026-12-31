import * as React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { VisibilityControl } from "@/components/shared/visibility-control";
import type { VisibilityScope } from "@/types/domain";
import { cn } from "@/lib/utils";

export interface ReflectionCardProps {
  prompt?: string;
  excerpt: string;
  authorLabel: string;
  dateLabel: string;
  visibility: VisibilityScope;
  className?: string;
}

export function ReflectionCard({
  prompt,
  excerpt,
  authorLabel,
  dateLabel,
  visibility,
  className,
}: ReflectionCardProps) {
  return (
    <Card className={cn(className)}>
      <CardContent className="space-y-3.5 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="type-caption text-text-secondary">
            {authorLabel} · {dateLabel}
          </span>
          <VisibilityControl value={visibility} readOnly />
        </div>

        {prompt ? (
          <p className="type-caption font-medium text-primary">{prompt}</p>
        ) : null}

        <blockquote className="type-editorial text-text-primary">
          &ldquo;{excerpt}&rdquo;
        </blockquote>
      </CardContent>
    </Card>
  );
}
