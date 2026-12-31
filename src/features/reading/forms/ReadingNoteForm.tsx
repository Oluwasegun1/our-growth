"use client";

import { InputField } from "@/components/forms/input-field";
import { SelectField } from "@/components/forms/select-field";
import { TextAreaField } from "@/components/forms/textarea-field";
import { DatePicker } from "@/components/forms/date-picker";
import { createReadingNoteAction } from "@/features/reading/actions";
import { readingNoteSchema } from "@/features/reading/schemas";
import {
  FormActions,
  FormError,
  OptionalSection,
  ParticipantsField,
  RequiredNote,
  StringListEditor,
  VisibilityField,
} from "@/features/quick-actions/components/form-fields";
import { READING_KIND_OPTIONS } from "@/features/quick-actions/config/options";
import { useCreationForm } from "@/features/quick-actions/hooks/use-creation-form";
import { todayIsoDate } from "@/features/quick-actions/schemas/shared";
import type { CreationFormProps } from "@/features/quick-actions/types/quick-actions";

export function ReadingNoteForm({ onSuccess, onCancel }: CreationFormProps) {
  const f = useCreationForm({
    schema: readingNoteSchema,
    defaults: () => ({
      kind: "book_note" as const,
      bookTitle: "",
      author: "",
      chapterRef: "",
      title: "",
      content: "",
      whyItMatters: "",
      questions: [],
      discussionDate: "",
      participantIds: [],
      noteDate: todayIsoDate(),
      visibility: "shared" as const,
    }),
    submit: createReadingNoteAction,
    invalidate: ["reading_notes"],
    successMessage: "Note saved",
    successDescription: "Added to your Growth notebook.",
    onSuccess,
  });
  const v = f.values;
  const isDiscussion = v.kind === "discussion_topic";
  const isBookKind = v.kind === "book_note" || v.kind === "highlight";

  return (
    <form onSubmit={f.handleSubmit} noValidate className="space-y-5">
      <RequiredNote />
      <FormError message={f.serverError} />

      <SelectField
        label="Note type"
        value={v.kind}
        onValueChange={f.onSelect("kind")}
        options={READING_KIND_OPTIONS}
        disabled={f.isPending}
      />

      {isDiscussion ? (
        <>
          <InputField
            label="Topic"
            required
            placeholder="e.g. How we protect Sabbath rest during Master's prep"
            value={v.title}
            onChange={f.onInput("title")}
            error={f.errors.title}
            disabled={f.isPending}
          />

          <TextAreaField
            label="Why it matters"
            optional
            rows={3}
            placeholder="What prompted this topic?"
            value={v.whyItMatters}
            onChange={f.onInput("whyItMatters")}
            error={f.errors.whyItMatters}
            disabled={f.isPending}
          />

          <StringListEditor
            legend="Questions to explore"
            itemLabel="Question"
            addLabel="Add question"
            placeholder="Write a question to talk through together…"
            value={v.questions}
            onChange={(next) => f.setValue("questions", next)}
          />

          <DatePicker
            label="Proposed discussion date"
            optional
            clearable
            value={v.discussionDate}
            onValueChange={(d) => f.setValue("discussionDate", d)}
            disabled={f.isPending}
          />
        </>
      ) : (
        <>
          {isBookKind ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <InputField
                label="Book title"
                required
                placeholder="e.g. The Road to Character"
                value={v.bookTitle}
                onChange={f.onInput("bookTitle")}
                error={f.errors.bookTitle}
                disabled={f.isPending}
              />
              <InputField
                label="Author"
                optional
                placeholder="e.g. David Brooks"
                value={v.author}
                onChange={f.onInput("author")}
                disabled={f.isPending}
              />
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            {isBookKind ? (
              <InputField
                label="Chapter or page"
                optional
                placeholder="e.g. Ch. 4, p. 112"
                value={v.chapterRef}
                onChange={f.onInput("chapterRef")}
                disabled={f.isPending}
              />
            ) : null}
            <InputField
              label="Note title"
              optional
              placeholder="Optional headline"
              value={v.title}
              onChange={f.onInput("title")}
              disabled={f.isPending}
            />
          </div>

          <TextAreaField
            label={
              v.kind === "highlight"
                ? "Highlight"
                : v.kind === "question"
                  ? "Question"
                  : "Note"
            }
            required
            editorial
            autoResize
            rows={5}
            placeholder="Capture your thought without needing to set up a full book record first…"
            value={v.content}
            onChange={f.onInput("content")}
            error={f.errors.content}
            disabled={f.isPending}
          />
        </>
      )}

      <VisibilityField
        value={v.participantIds.length > 0 ? "shared" : v.visibility}
        onChange={(next) => f.setValue("visibility", next)}
        lockedToShared={v.participantIds.length > 0}
        lockReason="Notes with participants are shared with your partner."
        error={f.errors.visibility}
      />

      <OptionalSection title="Date & participants" hint="Optional details">
        <DatePicker
          label="Note date"
          value={v.noteDate}
          onValueChange={(d) => f.setValue("noteDate", d)}
          disabled={f.isPending}
        />
        <ParticipantsField
          value={v.participantIds}
          onChange={(ids) =>
            f.patch({
              participantIds: ids,
              visibility: ids.length > 0 ? "shared" : v.visibility,
            })
          }
        />
      </OptionalSection>

      <FormActions
        onCancel={onCancel}
        pending={f.isPending}
        submitLabel="Save note"
        pendingLabel="Saving note…"
      />
    </form>
  );
}
