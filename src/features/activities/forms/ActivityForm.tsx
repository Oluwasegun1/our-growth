"use client";

import { InputField } from "@/components/forms/input-field";
import { SelectField } from "@/components/forms/select-field";
import { TextAreaField } from "@/components/forms/textarea-field";
import { DatePicker } from "@/components/forms/date-picker";
import { createActivityAction } from "@/features/activities/actions";
import { activitySchema } from "@/features/activities/schemas";
import {
  FormActions,
  FormError,
  LinkedGoalField,
  OptionalSection,
  ParticipantsField,
  RecurrenceField,
  RequiredNote,
  VisibilityField,
} from "@/features/quick-actions/components/form-fields";
import {
  ACTIVITY_TYPE_OPTIONS,
  REMINDER_OPTIONS,
} from "@/features/quick-actions/config/options";
import { useCreationForm } from "@/features/quick-actions/hooks/use-creation-form";
import {
  RECURRENCE_DEFAULTS,
  todayIsoDate,
} from "@/features/quick-actions/schemas/shared";
import type { CreationFormProps } from "@/features/quick-actions/types/quick-actions";

export function ActivityForm({ onSuccess, onCancel }: CreationFormProps) {
  const f = useCreationForm({
    schema: activitySchema,
    defaults: () => ({
      title: "",
      description: "",
      activityType: "study_session" as const,
      activityDate: todayIsoDate(),
      startTime: "18:00",
      endTime: "",
      location: "",
      participantIds: [],
      goalId: "",
      reminder: "none" as const,
      visibility: "shared" as const,
      ...RECURRENCE_DEFAULTS,
    }),
    submit: createActivityAction,
    invalidate: ["activities", "lookups"],
    successMessage: "Activity scheduled",
    successDescription: "It now appears on your Calendar.",
    onSuccess,
  });
  const v = f.values;

  return (
    <form onSubmit={f.handleSubmit} noValidate className="space-y-5">
      <RequiredNote />
      <FormError message={f.serverError} />

      <InputField
        label="Activity title"
        required
        placeholder="e.g. Sunday tea & Chapter 4 book talk"
        value={v.title}
        onChange={f.onInput("title")}
        error={f.errors.title}
        disabled={f.isPending}
      />

      <SelectField
        label="Activity type"
        value={v.activityType}
        onValueChange={f.onSelect("activityType")}
        options={ACTIVITY_TYPE_OPTIONS}
        disabled={f.isPending}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <DatePicker
          label="Date"
          value={v.activityDate}
          onValueChange={(d) => f.setValue("activityDate", d)}
          error={f.errors.activityDate}
          disabled={f.isPending}
        />
        <InputField
          label="Start time"
          required
          type="time"
          value={v.startTime}
          onChange={f.onInput("startTime")}
          error={f.errors.startTime}
          disabled={f.isPending}
        />
        <InputField
          label="End time"
          optional
          type="time"
          value={v.endTime}
          onChange={f.onInput("endTime")}
          error={f.errors.endTime}
          disabled={f.isPending}
        />
      </div>

      <VisibilityField
        value={v.participantIds.length > 0 ? "shared" : v.visibility}
        onChange={(next) => f.setValue("visibility", next)}
        lockedToShared={v.participantIds.length > 0}
        lockReason="Activities with participants are shared so both partners can see them."
        error={f.errors.visibility}
      />

      <OptionalSection
        title="More options"
        hint="Description, location, participants, linked goal, reminder and recurrence"
        forceOpen={Boolean(
          f.errors.weekdays || f.errors.intervalEvery || f.errors.goalId,
        )}
      >
        <TextAreaField
          label="Description"
          optional
          value={v.description}
          onChange={f.onInput("description")}
          error={f.errors.description}
          disabled={f.isPending}
        />
        <InputField
          label="Location"
          optional
          placeholder="e.g. Study room, café, or video call"
          value={v.location}
          onChange={f.onInput("location")}
          error={f.errors.location}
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
        <LinkedGoalField
          value={v.goalId}
          onChange={(id) => f.setValue("goalId", id)}
          disabled={f.isPending}
        />
        <SelectField
          label="Reminder"
          value={v.reminder}
          onValueChange={f.onSelect("reminder")}
          options={REMINDER_OPTIONS}
          disabled={f.isPending}
        />
        <RecurrenceField
          value={v}
          onChange={f.patch}
          errors={f.errors}
          label="Recurrence"
        />
      </OptionalSection>

      <FormActions
        onCancel={onCancel}
        pending={f.isPending}
        submitLabel="Schedule activity"
        pendingLabel="Scheduling…"
      />
    </form>
  );
}
