"use client";

import * as React from "react";
import { Cloud } from "lucide-react";
import { InputField } from "@/components/forms/input-field";
import { SelectField } from "@/components/forms/select-field";
import { TextAreaField } from "@/components/forms/textarea-field";
import { DatePicker } from "@/components/forms/date-picker";
import { InlineMessage } from "@/components/feedback/inline-message";
import { createReflectionAction } from "@/features/reflections/actions";
import { reflectionSchema } from "@/features/reflections/schemas";
import {
  FormActions,
  FormError,
  LinkedGoalField,
  OptionalSection,
  RequiredNote,
  VisibilityField,
} from "@/features/quick-actions/components/form-fields";
import {
  REFLECTION_CATEGORY_OPTIONS,
  REFLECTION_PROMPTS,
} from "@/features/quick-actions/config/options";
import { useCreationForm } from "@/features/quick-actions/hooks/use-creation-form";
import { todayIsoDate } from "@/features/quick-actions/schemas/shared";
import type { CreationFormProps } from "@/features/quick-actions/types/quick-actions";

const DRAFT_KEY = "our-growth:reflection-draft";

export function ReflectionForm({ onSuccess, onCancel }: CreationFormProps) {
  const f = useCreationForm({
    schema: reflectionSchema,
    defaults: () => {
      if (typeof window !== "undefined") {
        try {
          const raw = window.localStorage.getItem(DRAFT_KEY);
          if (raw) {
            const parsed = JSON.parse(raw) as {
              title?: string;
              content?: string;
              category?: string;
            };
            return {
              title: parsed.title ?? "",
              content: parsed.content ?? "",
              category:
                (parsed.category as "general") ?? "general",
              reflectionDate: todayIsoDate(),
              goalId: "",
              visibility: "shared" as const,
            };
          }
        } catch {
          // Ignore malformed draft
        }
      }
      return {
        title: "",
        content: "",
        category: "general" as const,
        reflectionDate: todayIsoDate(),
        goalId: "",
        visibility: "shared" as const,
      };
    },
    submit: createReflectionAction,
    invalidate: ["reflections"],
    successMessage: "Reflection saved",
    successDescription: "Shared in your notebook for weekly review.",
    onSuccess: () => {
      try {
        window.localStorage.removeItem(DRAFT_KEY);
      } catch {
        // Ignore storage error
      }
      onSuccess();
    },
  });
  const v = f.values;

  const draftSaved = Boolean(v.title.trim() || v.content.trim());

  React.useEffect(() => {
    if (!v.title && !v.content) return;
    try {
      window.localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({
          title: v.title,
          content: v.content,
          category: v.category,
        }),
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [v.title, v.content, v.category]);

  function insertPrompt(prompt: string) {
    const next = v.content.trim()
      ? `${v.content.trimEnd()}\n\n${prompt}\n`
      : `${prompt}\n`;
    f.setValue("content", next);
  }

  return (
    <form onSubmit={f.handleSubmit} noValidate className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <RequiredNote />
        <span className="inline-flex items-center gap-1.5 type-caption text-text-muted">
          <Cloud className="size-3.5" aria-hidden="true" />
          <span>{draftSaved ? "Draft saved locally" : "Autosaves locally"}</span>
        </span>
      </div>

      <InlineMessage tone="info" title="Shared reflection only for now">
        Private reflections require client-side encryption (Milestone 07) so
        plaintext private notes are never stored. Reflections saved here are
        visible to both partners.
      </InlineMessage>

      <FormError message={f.serverError} />

      <div className="grid gap-4 sm:grid-cols-2">
        <DatePicker
          label="Date"
          value={v.reflectionDate}
          onValueChange={(d) => f.setValue("reflectionDate", d)}
          error={f.errors.reflectionDate}
          disabled={f.isPending}
        />
        <SelectField
          label="Category"
          value={v.category}
          onValueChange={f.onSelect("category")}
          options={REFLECTION_CATEGORY_OPTIONS}
          disabled={f.isPending}
        />
      </div>

      <InputField
        label="Title"
        optional
        placeholder="e.g. Protecting quiet mornings"
        value={v.title}
        onChange={f.onInput("title")}
        error={f.errors.title}
        disabled={f.isPending}
      />

      <div className="space-y-2">
        <p className="type-caption font-medium text-text-secondary">
          Optional prompts (tap to insert)
        </p>
        <div className="flex flex-wrap gap-1.5">
          {REFLECTION_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => insertPrompt(prompt)}
              className="min-h-9 cursor-pointer rounded-full border border-border bg-surface-subtle px-3 py-1 text-xs text-text-secondary transition-colors duration-[150ms] hover:border-border-strong hover:text-text-primary focus-visible:outline-2 focus-visible:outline-ring"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      <TextAreaField
        label="Reflection"
        required
        editorial
        autoResize
        rows={6}
        placeholder="Write freely at your own pace…"
        value={v.content}
        onChange={f.onInput("content")}
        error={f.errors.content}
        disabled={f.isPending}
      />

      <VisibilityField
        value="shared"
        onChange={() => {}}
        lockedToShared
        lockReason="Reflections are shared with your partner until encrypted private notes launch in Milestone 07."
      />

      <OptionalSection title="Link to a goal" hint="Optional connection">
        <LinkedGoalField
          value={v.goalId}
          onChange={(id) => f.setValue("goalId", id)}
          disabled={f.isPending}
        />
      </OptionalSection>

      <FormActions
        onCancel={onCancel}
        pending={f.isPending}
        submitLabel="Save shared reflection"
        pendingLabel="Saving reflection…"
      />
    </form>
  );
}
