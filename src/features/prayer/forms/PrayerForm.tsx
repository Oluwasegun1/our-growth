"use client";

import { InputField } from "@/components/forms/input-field";
import { TextAreaField } from "@/components/forms/textarea-field";
import { DatePicker } from "@/components/forms/date-picker";
import { PersonSelector } from "@/components/shared/person-selector";
import { createPrayerSessionAction } from "@/features/prayer/actions";
import { prayerSchema } from "@/features/prayer/schemas";
import {
  FormActions,
  FormError,
  RequiredNote,
  VisibilityField,
} from "@/features/quick-actions/components/form-fields";
import { useCreationForm } from "@/features/quick-actions/hooks/use-creation-form";
import { useMemberOptions } from "@/features/quick-actions/hooks/use-lookups";
import { todayIsoDate } from "@/features/quick-actions/schemas/shared";
import type { CreationFormProps } from "@/features/quick-actions/types/quick-actions";

export function PrayerForm({ onSuccess, onCancel }: CreationFormProps) {
  const members = useMemberOptions();

  const f = useCreationForm({
    schema: prayerSchema,
    defaults: () => ({
      title: "",
      sessionDate: todayIsoDate(),
      startTime: "06:30",
      durationMinutes: "30",
      participantIds: [] as string[],
      focus: "",
      visibility: "private" as const,
    }),
    submit: createPrayerSessionAction,
    invalidate: ["prayer_sessions"],
    successMessage: "Prayer session planned",
    successDescription:
      "Attendance and reflections are kept separate and never scored.",
    onSuccess,
  });
  const v = f.values;
  const isShared = v.participantIds.length > 0 || v.visibility === "shared";

  return (
    <form onSubmit={f.handleSubmit} noValidate className="space-y-5">
      <RequiredNote />
      <FormError message={f.serverError} />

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
        value={isShared ? "shared" : v.visibility}
        onChange={(next) => f.setValue("visibility", next)}
        lockedToShared={isShared}
        lockReason="Shared prayer sessions are visible to both partners."
        error={f.errors.visibility}
      />

      <FormActions
        onCancel={onCancel}
        pending={f.isPending}
        submitLabel="Plan prayer session"
        pendingLabel="Saving session…"
      />
    </form>
  );
}
