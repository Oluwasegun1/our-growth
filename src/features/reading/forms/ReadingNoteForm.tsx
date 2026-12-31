"use client";

import { InputField } from "@/components/forms/input-field";
import { SelectField } from "@/components/forms/select-field";
import { TextAreaField } from "@/components/forms/textarea-field";
import { DatePicker } from "@/components/forms/date-picker";
import { PersonSelector } from "@/components/shared/person-selector";
import { createReadingNoteAction } from "@/features/reading/actions";
import { readingNoteSchema } from "@/features/reading/schemas";
import {
  FormActions,
  FormError,
  OptionalSection,
  RequiredNote,
  StringListEditor,
  VisibilityField,
} from "@/features/quick-actions/components/form-fields";
import { READING_KIND_OPTIONS } from "@/features/quick-actions/config/options";
import { useCreationForm } from "@/features/quick-actions/hooks/use-creation-form";
import { useMemberOptions } from "@/features/quick-actions/hooks/use-lookups";
import { todayIsoDate } from "@/features/quick-actions/schemas/shared";
import type { CreationFormProps } from "@/features/quick-actions/types/quick-actions";

export function ReadingNoteForm({ onSuccess, onCancel }: CreationFormProps) {
  const members = useMemberOptions();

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
      questions: [] as string[],
      discussionDate: "",
      participantIds: [] as string[],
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
  const isShared = v.participantIds.length > 0 || v.visibility === "shared";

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

      <PersonSelector
        members={members.data}
        value={isShared ? "shared" : "personal"}
        disabled={f.isPending}
        onChange={(ownership, partnerIds) =>
          f.patch({
            participantIds: ownership === "shared" ? partnerIds : [],
            visibility: ownership === "shared" ? "shared" : "private",
          })
        }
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
        value={isShared ? "shared" : v.visibility}
        onChange={(next) => f.setValue("visibility", next)}
        lockedToShared={isShared}
        lockReason="Shared notes and discussion topics are visible to both partners."
        error={f.errors.visibility}
      />

      <OptionalSection title="Note date" hint="Defaults to today">
        <DatePicker
          label="Note date"
          value={v.noteDate}
          onValueChange={(d) => f.setValue("noteDate", d)}
          disabled={f.isPending}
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
