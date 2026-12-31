import * as React from "react";
import { BookOpen } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface ScriptureCardProps {
  reference: string;
  translation?: string;
  passage: string;
  note?: string;
  className?: string;
}

export function ScriptureCard({
  reference,
  translation,
  passage,
  note,
  className,
}: ScriptureCardProps) {
  return (
    <Card className={cn("bg-surface-subtle/60", className)}>
      <CardContent className="space-y-3 p-5">
        <div className="flex items-center gap-2 text-accent">
          <BookOpen className="size-4 shrink-0" aria-hidden="true" />
          <span className="type-caption font-medium tracking-wide">
            {reference}
            {translation ? ` (${translation})` : ""}
          </span>
        </div>

        <blockquote className="type-editorial italic text-text-primary">
          &ldquo;{passage}&rdquo;
        </blockquote>

        {note ? (
          <p className="type-body border-t border-border pt-3 text-text-secondary">
            {note}
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
