"use client";

import { InputField } from "@/components/forms/input-field";
import { TextAreaField } from "@/components/forms/textarea-field";
import { DatePicker } from "@/components/forms/date-picker";
import { createPrayerSessionAction } from "@/features/prayer/actions";
import { prayerSchema } from "@/features/prayer/schemas";
import {
  FormActions,
  FormError,
  OptionalSection,
  ParticipantsField,
  RequiredNote,
  VisibilityField,
} from "@/features/quick-actions/components/form-fields";
import { useCreationForm } from "@/features/quick-actions/hooks/use-creation-form";
import { todayIsoDate } from "@/features/quick-actions/schemas/shared";
import type { CreationFormProps } from "@/features/quick-actions/types/quick-actions";

export function PrayerForm({ onSuccess, onCancel }: CreationFormProps) {
  const f = useCreationForm({
    schema: prayerSchema,
    defaults: () => ({
      title: "",
      sessionDate: todayIsoDate(),
      startTime: "06:30",
      durationMinutes: "30",
      participantIds: [],
      focus: "",
      visibility: "private" as const,
    }),
    submit: createPrayerSessionAction,
    invalidate: ["prayer_sessions"],
    successMessage: "Prayer session planned",
    successDescription: "Attendance and reflections are kept separate and never scored.",
    onSuccess,
  });
  const v = f.values;

  return (
    <form onSubmit={f.handleSubmit} noValidate className="space-y-5">
      <RequiredNote />
      <FormError message={f.serverError} />

      <InputField
        label="Session title"
        required
        placeholder="e.g. Morning quiet prayer"
        value={v.title}
        onChange={f.onInput("title")}
        error={f.errors.title}
        disabled={f.isPending}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <DatePicker
          label="Date"
          value={v.sessionDate}
          onValueChange={(d) => f.setValue("sessionDate", d)}
          error={f.errors.sessionDate}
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
          label="Duration (minutes)"
          required
          type="number"
          inputMode="numeric"
          min={1}
          max={720}
          value={v.durationMinutes}
          onChange={f.onInput("durationMinutes")}
          error={f.errors.durationMinutes}
          disabled={f.isPending}
        />
      </div>

      <TextAreaField
        label="Prayer focus"
        optional
        editorial
        rows={3}
        placeholder="What would you like to hold before God during this time?"
        value={v.focus}
        onChange={f.onInput("focus")}
        disabled={f.isPending}
      />

      <VisibilityField
        value={v.participantIds.length > 0 ? "shared" : v.visibility}
        onChange={(next) => f.setValue("visibility", next)}
        lockedToShared={v.participantIds.length > 0}
        lockReason="Sessions with participants are shared so both partners can see them."
        error={f.errors.visibility}
      />

      <OptionalSection title="Participants" hint="Pray together or solo">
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
        submitLabel="Plan prayer session"
        pendingLabel="Saving session…"
      />
    </form>
  );
}
