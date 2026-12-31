import * as React from "react";
import { BookMarked } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { VisibilityControl } from "@/components/shared/visibility-control";
import type { ItemStatus, VisibilityScope } from "@/types/domain";
import { cn } from "@/lib/utils";

export interface BookCardProps {
  title: string;
  author: string;
  status: ItemStatus;
  currentProgressLabel?: string;
  discussionPrompt?: string;
  visibility: VisibilityScope;
  className?: string;
}

export function BookCard({
  title,
  author,
  status,
  currentProgressLabel,
  discussionPrompt,
  visibility,
  className,
}: BookCardProps) {
  return (
    <Card className={cn(className)}>
      <CardContent className="space-y-3 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <StatusBadge status={status} />
          <VisibilityControl value={visibility} readOnly />
        </div>

        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-md bg-accent-subtle text-accent"
          >
            <BookMarked className="size-4" />
          </span>
          <div className="min-w-0 space-y-0.5">
            <h3 className="type-h3 text-text-primary">{title}</h3>
            <p className="type-caption text-text-secondary">by {author}</p>
          </div>
        </div>

        {currentProgressLabel ? (
          <p className="type-caption text-text-secondary">
            {currentProgressLabel}
          </p>
        ) : null}

        {discussionPrompt ? (
          <p className="type-body border-t border-border pt-3 text-text-secondary">
            <strong className="font-medium text-text-primary">
              To discuss:
            </strong>{" "}
            {discussionPrompt}
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
