"use client";

import { InputField } from "@/components/forms/input-field";
import { SelectField } from "@/components/forms/select-field";
import { TextAreaField } from "@/components/forms/textarea-field";
import { DatePicker } from "@/components/forms/date-picker";
import { PersonSelector } from "@/components/shared/person-selector";
import { createCommitmentAction } from "@/features/commitments/actions";
import { commitmentSchema } from "@/features/commitments/schemas";
import {
  FormActions,
  FormError,
  LinkedGoalField,
  OptionalSection,
  RecurrenceField,
  RequiredNote,
  VisibilityField,
} from "@/features/quick-actions/components/form-fields";
import { DurationField } from "@/features/quick-actions/components/duration-field";
import {
  CATEGORY_OPTIONS,
  REMINDER_OPTIONS,
} from "@/features/quick-actions/config/options";
import { useCreationForm } from "@/features/quick-actions/hooks/use-creation-form";
import { useMemberOptions } from "@/features/quick-actions/hooks/use-lookups";
import {
  RECURRENCE_DEFAULTS,
  todayIsoDate,
} from "@/features/quick-actions/schemas/shared";
import type { CreationFormProps } from "@/features/quick-actions/types/quick-actions";

export function CommitmentForm({ onSuccess, onCancel }: CreationFormProps) {
  const membersQuery = useMemberOptions();
  const members = membersQuery.data ?? [];

  const f = useCreationForm({
    schema: commitmentSchema,
    defaults: () => ({
      ownership: "personal" as const,
      participantIds: [] as string[],
      responsibleMode: "user" as const,
      responsibleUserId: "",
      title: "",
      description: "",
      category: "personal_development" as const,
      goalId: "",
      projectId: "",
      scheduledDate: todayIsoDate(),
      scheduledTime: "",
      durationMinutes: "",
      reminder: "none" as const,
      visibility: "private" as const,
      ...RECURRENCE_DEFAULTS,
    }),
    submit: createCommitmentAction,
    invalidate: ["commitments", "lookups"],
    successMessage: "Commitment added",
    successDescription: "It will appear in Today's focus.",
    onSuccess,
  });
  const v = f.values;

  return (
    <form onSubmit={f.handleSubmit} noValidate className="space-y-5">
      <RequiredNote />
      <FormError message={f.serverError} />

      <PersonSelector
        members={members.length > 0 ? members : undefined}
        value={v.ownership}
        disabled={f.isPending}
        onChange={(ownership, partnerIds) =>
          f.patch({
            ownership,
            participantIds: partnerIds,
            responsibleMode: ownership === "shared" ? "shared" : "user",
            responsibleUserId: "",
            visibility: ownership === "shared" ? "shared" : "private",
          })
        }
      />

      {v.ownership === "shared" ? (
        <PersonSelector
          mode="responsibility"
          members={members.length > 0 ? members : undefined}
          disabled={f.isPending}
          value={{
            mode: v.responsibleMode,
            userId: v.responsibleUserId || null,
          }}
          onChange={(next) =>
            f.patch({
              responsibleMode: next.mode,
              responsibleUserId: next.userId ?? "",
            })
          }
        />
      ) : null}

      <InputField
        label="Commitment title"
        required
        placeholder="e.g. Morning prayer and scripture reading"
        value={v.title}
        onChange={f.onInput("title")}
        error={f.errors.title}
        disabled={f.isPending}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <DatePicker
          label="Scheduled date"
          value={v.scheduledDate}
          onValueChange={(d) => f.setValue("scheduledDate", d)}
          error={f.errors.scheduledDate}
          disabled={f.isPending}
        />
        <InputField
          label="Time"
          optional
          type="time"
          value={v.scheduledTime}
          onChange={f.onInput("scheduledTime")}
          error={f.errors.scheduledTime}
          disabled={f.isPending}
        />
      </div>

      <SelectField
        label="Category"
        value={v.category}
        onValueChange={f.onSelect("category")}
        options={CATEGORY_OPTIONS}
        disabled={f.isPending}
      />

      <RecurrenceField value={v} onChange={f.patch} errors={f.errors} />

      <VisibilityField
        value={v.ownership === "shared" ? "shared" : v.visibility}
        onChange={(next) => f.setValue("visibility", next)}
        lockedToShared={v.ownership === "shared"}
        lockReason="Shared commitments are visible to both partners."
        error={f.errors.visibility}
      />

      <OptionalSection
        title="More options"
        hint="Description, linked goal, duration and reminder"
        forceOpen={Boolean(f.errors.description || f.errors.goalId)}
      >
        <TextAreaField
          label="Description"
          optional
          value={v.description}
          onChange={f.onInput("description")}
          error={f.errors.description}
          disabled={f.isPending}
        />
        <LinkedGoalField
          value={v.goalId}
          onChange={(id) => f.setValue("goalId", id)}
          disabled={f.isPending}
        />
        <DurationField
          label="Estimated duration"
          value={v.durationMinutes}
          onChange={(d) => f.setValue("durationMinutes", d)}
        />
        <SelectField
          label="Reminder"
          value={v.reminder}
          onValueChange={f.onSelect("reminder")}
          options={REMINDER_OPTIONS}
        />
      </OptionalSection>

      <FormActions
        onCancel={onCancel}
        pending={f.isPending}
        submitLabel="Add commitment"
      />
    </form>
  );
}
