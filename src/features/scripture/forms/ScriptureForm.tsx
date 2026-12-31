"use client";

import { InputField } from "@/components/forms/input-field";
import { SelectField } from "@/components/forms/select-field";
import { TextAreaField } from "@/components/forms/textarea-field";
import { DatePicker } from "@/components/forms/date-picker";
import { PersonSelector } from "@/components/shared/person-selector";
import { createScriptureReadingAction } from "@/features/scripture/actions";
import { scriptureSchema } from "@/features/scripture/schemas";
import {
  FormActions,
  FormError,
  OptionalSection,
  RequiredNote,
  VisibilityField,
} from "@/features/quick-actions/components/form-fields";
import { BIBLE_BOOKS } from "@/features/quick-actions/config/options";
import { useCreationForm } from "@/features/quick-actions/hooks/use-creation-form";
import { useMemberOptions } from "@/features/quick-actions/hooks/use-lookups";
import { todayIsoDate } from "@/features/quick-actions/schemas/shared";
import type { CreationFormProps } from "@/features/quick-actions/types/quick-actions";

export function ScriptureForm({ onSuccess, onCancel }: CreationFormProps) {
  const members = useMemberOptions();

  const f = useCreationForm({
    schema: scriptureSchema,
    defaults: () => ({
      title: "",
      bibleBook: "Psalms",
      passage: "",
      readingDate: todayIsoDate(),
      planName: "",
      ownership: "personal" as const,
      notes: "",
      visibility: "private" as const,
    }),
    submit: createScriptureReadingAction,
    invalidate: ["scripture_readings"],
    successMessage: "Scripture reading recorded",
    successDescription: "Stored as a passage reference with your own notes.",
    onSuccess,
  });
  const v = f.values;

  return (
    <form onSubmit={f.handleSubmit} noValidate className="space-y-5">
      <RequiredNote />
      <FormError message={f.serverError} />

      <PersonSelector
        members={members.data}
        value={v.ownership}
        disabled={f.isPending}
        onChange={(ownership) =>
          f.patch({
            ownership,
            visibility: ownership === "shared" ? "shared" : "private",
          })
        }
      />

      <InputField
        label="Reading title"
        required
        placeholder="e.g. Morning Psalm on wisdom"
        value={v.title}
        onChange={f.onInput("title")}
        error={f.errors.title}
        disabled={f.isPending}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label="Bible book"
          value={v.bibleBook}
          onValueChange={f.onSelect("bibleBook")}
          options={BIBLE_BOOKS.map((book) => ({ value: book, label: book }))}
          error={f.errors.bibleBook}
          disabled={f.isPending}
        />
        <InputField
          label="Chapter or passage"
          required
          placeholder="e.g. 90:1–12"
          value={v.passage}
          onChange={f.onInput("passage")}
          helpText="Store the reference rather than copying copyrighted translation text."
          error={f.errors.passage}
          disabled={f.isPending}
        />
      </div>

      <DatePicker
        label="Reading date"
        value={v.readingDate}
        onValueChange={(d) => f.setValue("readingDate", d)}
        error={f.errors.readingDate}
        disabled={f.isPending}
      />

      <VisibilityField
        value={v.ownership === "shared" ? "shared" : v.visibility}
        onChange={(next) => f.setValue("visibility", next)}
        lockedToShared={v.ownership === "shared"}
        lockReason="Shared Scripture readings and plans are visible to both partners."
        error={f.errors.visibility}
      />

      <OptionalSection title="Reading plan & notes" hint="Optional context">
        <InputField
          label="Reading plan"
          optional
          placeholder="e.g. Psalms in 30 days"
          value={v.planName}
          onChange={f.onInput("planName")}
          disabled={f.isPending}
        />
        <TextAreaField
          label="Your notes"
          optional
          editorial
          rows={4}
          placeholder="What stood out to you as you read?"
          value={v.notes}
          onChange={f.onInput("notes")}
          disabled={f.isPending}
        />
      </OptionalSection>

      <FormActions
        onCancel={onCancel}
        pending={f.isPending}
        submitLabel="Save reading"
        pendingLabel="Saving reading…"
      />
    </form>
  );
}
