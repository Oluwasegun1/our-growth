"use client";

import { Lock } from "lucide-react";
import { TextAreaField } from "@/components/forms/textarea-field";
import { InlineMessage } from "@/components/feedback/inline-message";
import { AppButton } from "@/components/ui/app-button";
import { CHECK_IN_PROMPTS } from "@/features/quick-actions/config/options";
import type { CreationFormProps } from "@/features/quick-actions/types/quick-actions";

export interface CheckInFormProps extends CreationFormProps {
  mode: "personal" | "relationship";
  unavailableReason?: string;
}

export function CheckInForm({
  mode,
  unavailableReason,
  onCancel,
}: CheckInFormProps) {
  const prompts = CHECK_IN_PROMPTS[mode];

  return (
    <div className="space-y-5">
      <InlineMessage
        tone="warning"
        title="Saving is paused until encrypted notes are ready"
      >
        {unavailableReason ??
          "Check-in responses are private reflections and will not be stored in plaintext."}
      </InlineMessage>

      <div className="space-y-4 opacity-80">
        {prompts.map((prompt) => (
          <TextAreaField
            key={prompt.key}
            label={prompt.label}
            editorial
            rows={2}
            disabled
            placeholder="Available once encrypted reflections ship…"
          />
        ))}
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs text-text-muted">
          <Lock className="size-3.5" aria-hidden="true" />
          <span>No plaintext data is saved</span>
        </span>
        <AppButton type="button" variant="outline" onClick={onCancel}>
          Close
        </AppButton>
      </div>
    </div>
  );
}
