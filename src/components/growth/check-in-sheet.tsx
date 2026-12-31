"use client";

import * as React from "react";
import { ArrowLeft, ArrowRight, Check, Cloud } from "lucide-react";
import { toast } from "sonner";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { VisibilityControl } from "@/components/shared/visibility-control";
import { ProgressIndicator } from "@/components/shared/progress-indicator";
import type { VisibilityScope } from "@/types/domain";

export interface CheckInPrompt {
  id: string;
  question: string;
  helperText?: string;
  optional?: boolean;
}

const DEFAULT_PROMPTS: readonly CheckInPrompt[] = [
  {
    id: "gratitude",
    question: "What brought quiet gratitude or clarity today?",
    helperText: "A short sentence or two is plenty.",
    optional: false,
  },
  {
    id: "energy",
    question: "Where did your attention feel most aligned with what matters?",
    helperText: "Skip if you prefer to move straight to tomorrow.",
    optional: true,
  },
  {
    id: "tomorrow",
    question: "What is one unhurried intention for tomorrow?",
    helperText: "This can stay private or be shared with your partner.",
    optional: true,
  },
];

export interface CheckInSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  prompts?: readonly CheckInPrompt[];
}

export function CheckInSheet({
  open,
  onOpenChange,
  title = "Evening check-in",
  prompts = DEFAULT_PROMPTS,
}: CheckInSheetProps) {
  const [stepIndex, setStepIndex] = React.useState(0);
  const [answers, setAnswers] = React.useState<Record<string, string>>({});
  const [visibility, setVisibility] = React.useState<VisibilityScope>("shared");
  const [draftSaved, setDraftSaved] = React.useState(false);

  const currentPrompt = prompts[stepIndex] ?? prompts[0];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === prompts.length - 1;
  const progressPercent = Math.round(((stepIndex + 1) / prompts.length) * 100);

  function handleAnswerChange(value: string) {
    setAnswers((prev) => ({ ...prev, [currentPrompt.id]: value }));
    setDraftSaved(true);
  }

  function handleNext() {
    if (!isLast) {
      setStepIndex((prev) => prev + 1);
      return;
    }

    onOpenChange(false);
    setStepIndex(0);
    toast.success("Check-in draft reviewed", {
      description:
        "Preview mode — saving check-ins to Supabase will be enabled in a later milestone.",
    });
  }

  function handleSkip() {
    if (!isLast) {
      setStepIndex((prev) => prev + 1);
    } else {
      handleNext();
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        className="mx-auto max-w-xl sm:max-w-xl"
      >
        <SheetHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <SheetTitle>{title}</SheetTitle>
            <span className="inline-flex items-center gap-1.5 text-xs text-text-secondary">
              <Cloud className="size-3.5 text-text-muted" aria-hidden="true" />
              <span>{draftSaved ? "Draft saved locally" : "Draft autosave ready"}</span>
            </span>
          </div>
          <SheetDescription>
            Prompt {stepIndex + 1} of {prompts.length}
            {currentPrompt.optional ? " · Optional" : ""}
          </SheetDescription>
        </SheetHeader>

        <div className="mt-4 space-y-5">
          <ProgressIndicator
            value={progressPercent}
            showValue={false}
            label={`Check-in progress: step ${stepIndex + 1} of ${prompts.length}`}
          />

          <div className="space-y-2.5">
            <label
              htmlFor={`checkin-${currentPrompt.id}`}
              className="type-h3 block text-text-primary"
            >
              {currentPrompt.question}
            </label>
            {currentPrompt.helperText ? (
              <p className="type-caption text-text-secondary">
                {currentPrompt.helperText}
              </p>
            ) : null}
            <Textarea
              id={`checkin-${currentPrompt.id}`}
              rows={4}
              placeholder="Write calmly, at your own pace..."
              value={answers[currentPrompt.id] ?? ""}
              onChange={(event) => handleAnswerChange(event.target.value)}
              className="font-serif text-base leading-relaxed"
            />
          </div>

          <VisibilityControl value={visibility} onChange={setVisibility} />
        </div>

        <SheetFooter className="mt-6 flex-row items-center justify-between gap-2 sm:justify-between">
          <div className="flex items-center gap-2">
            {!isFirst ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => setStepIndex((prev) => Math.max(0, prev - 1))}
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
                <span>Back</span>
              </Button>
            ) : null}
            {currentPrompt.optional ? (
              <Button type="button" variant="ghost" onClick={handleSkip}>
                Skip
              </Button>
            ) : null}
          </div>

          <Button type="button" onClick={handleNext}>
            {isLast ? (
              <>
                <Check className="size-4" aria-hidden="true" />
                <span>Finish check-in</span>
              </>
            ) : (
              <>
                <span>Next prompt</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </>
            )}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
