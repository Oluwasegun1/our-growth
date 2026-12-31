"use client";

import { InputField } from "@/components/forms/input-field";
import { SelectField } from "@/components/forms/select-field";
import { TextAreaField } from "@/components/forms/textarea-field";
import { DatePicker } from "@/components/forms/date-picker";
import { PersonSelector } from "@/components/shared/person-selector";
import { createActivityAction } from "@/features/activities/actions";
import { activitySchema } from "@/features/activities/schemas";
import {
  FormActions,
  FormError,
  LinkedGoalField,
  OptionalSection,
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
  useMemberOptions,
  useProjectOptions,
} from "@/features/quick-actions/hooks/use-lookups";
import {
  RECURRENCE_DEFAULTS,
  todayIsoDate,
} from "@/features/quick-actions/schemas/shared";
import type { CreationFormProps } from "@/features/quick-actions/types/quick-actions";

const ACTIVITY_STATUS_OPTIONS = [
  { value: "planned", label: "Planned" },
  { value: "in_progress", label: "In progress" },
  { value: "completed", label: "Completed" },
] as const;

export function ActivityForm({ onSuccess, onCancel }: CreationFormProps) {
  const membersQuery = useMemberOptions();
  const projectsQuery = useProjectOptions();
  const members = membersQuery.data ?? [];

  const f = useCreationForm({
    schema: activitySchema,
    defaults: () => ({
      ownership: "shared" as const,
      title: "",
      description: "",
      notes: "",
      activityType: "study_session" as const,
      status: "planned" as const,
      activityDate: todayIsoDate(),
      startTime: "18:00",
      endTime: "",
      location: "",
      participantIds: [] as string[],
      responsibleMode: "shared" as const,
      responsibleUserId: "",
      goalId: "",
      projectId: "",
      reminder: "none" as const,
      visibility: "shared" as const,
      ...RECURRENCE_DEFAULTS,
    }),
    submit: createActivityAction,
    invalidate: ["activities", "lookups"],
    successMessage: "Activity scheduled",
    successDescription: "It now appears on Calendar and in the assignee's Today view.",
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
        onChange={(ownership, partnerIds) => {
          f.patch({
            ownership,
            participantIds: partnerIds,
            responsibleMode: ownership === "shared" ? "shared" : "user",
            responsibleUserId: "",
            visibility: ownership === "shared" ? "shared" : "private",
          });
        }}
      />

      {v.ownership === "shared" ? (
        <PersonSelector
          mode="responsibility"
          label="Responsible person"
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
          helpText="Assigned activities appear in that person's Today view while staying visible on your shared Calendar."
        />
      ) : null}

      <InputField
        label="Activity title"
        required
        placeholder="e.g. Research three UK universities or Sunday book talk"
        value={v.title}
        onChange={f.onInput("title")}
        error={f.errors.title}
        disabled={f.isPending}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label="Activity type"
          value={v.activityType}
          onValueChange={f.onSelect("activityType")}
          options={ACTIVITY_TYPE_OPTIONS}
          disabled={f.isPending}
        />
        <SelectField
          label="Status"
          value={v.status}
          onValueChange={f.onSelect("status")}
          options={ACTIVITY_STATUS_OPTIONS}
          disabled={f.isPending}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <DatePicker
          label="Due / scheduled date"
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
        value={v.ownership === "shared" ? "shared" : v.visibility}
        onChange={(next) => f.setValue("visibility", next)}
        lockedToShared={v.ownership === "shared"}
        lockReason="Shared activities are visible to both partners."
        error={f.errors.visibility}
      />

      <OptionalSection
        title="Related goal, project, notes & recurrence"
        hint="Connect to a goal or project, add location, notes, reminder, or repeat schedule"
        forceOpen={Boolean(
          f.errors.weekdays || f.errors.intervalEvery || f.errors.goalId,
        )}
      >
        <LinkedGoalField
          value={v.goalId}
          onChange={(id) => f.setValue("goalId", id)}
          disabled={f.isPending}
        />
        <SelectField
          label="Related project"
          optional
          value={v.projectId || "none"}
          onValueChange={(next) =>
            f.setValue("projectId", next === "none" ? "" : next)
          }
          loading={projectsQuery.isLoading}
          options={[
            { value: "none", label: "No related project" },
            ...(projectsQuery.data ?? []),
          ]}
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
        <TextAreaField
          label="Description"
          optional
          rows={2}
          value={v.description}
          onChange={f.onInput("description")}
          error={f.errors.description}
          disabled={f.isPending}
        />
        <TextAreaField
          label="Notes"
          optional
          rows={2}
          placeholder="Links, agenda points, or checklist notes…"
          value={v.notes}
          onChange={f.onInput("notes")}
          error={f.errors.notes}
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
