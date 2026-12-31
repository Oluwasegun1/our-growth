import * as React from "react";
import { Eye, EyeOff, HeartHandshake } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface RevealEntry {
  partnerName: string;
  submitted: boolean;
  answer?: string;
}

export interface RevealCardProps {
  prompt: string;
  partnerA: RevealEntry;
  partnerB: RevealEntry;
  className?: string;
}

/**
 * Relationship check-in reveal card.
 * Keeps answers hidden until both partners submit, with a gentle zero-pressure waiting state.
 */
export function RevealCard({
  prompt,
  partnerA,
  partnerB,
  className,
}: RevealCardProps) {
  const bothSubmitted = partnerA.submitted && partnerB.submitted;

  return (
    <Card className={cn(className)}>
      <CardContent className="space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-accent">
            <HeartHandshake className="size-4" aria-hidden="true" />
            <span>Mutual reflection</span>
          </span>

          <Badge variant={bothSubmitted ? "done" : "default"}>
            {bothSubmitted ? (
              <>
                <Eye className="size-3" aria-hidden="true" />
                <span>Both shared</span>
              </>
            ) : (
              <>
                <EyeOff className="size-3" aria-hidden="true" />
                <span>Waiting gently</span>
              </>
            )}
          </Badge>
        </div>

        <h3 className="type-h3 text-text-primary">{prompt}</h3>

        {bothSubmitted ? (
          <div className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
            {[partnerA, partnerB].map((entry) => (
              <div key={entry.partnerName} className="space-y-1.5">
                <p className="type-caption font-medium text-primary">
                  {entry.partnerName}
                </p>
                <p className="type-editorial text-text-primary">
                  {entry.answer}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3 rounded-lg border border-border bg-surface-subtle/60 p-4">
            <p className="type-body text-text-secondary">
              Answers stay tucked away until both of you have had a quiet moment
              to write. No rush — whenever you&apos;re both ready, your thoughts
              will open together.
            </p>
            <div className="flex flex-wrap gap-3 text-xs">
              {[partnerA, partnerB].map((entry) => (
                <span
                  key={entry.partnerName}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-medium",
                    entry.submitted
                      ? "bg-success-subtle text-success"
                      : "bg-surface text-text-secondary border border-border",
                  )}
                >
                  <span>{entry.partnerName}:</span>
                  <span>{entry.submitted ? "Ready" : "Taking time"}</span>
                </span>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
