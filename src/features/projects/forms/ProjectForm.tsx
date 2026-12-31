"use client";

import { InputField } from "@/components/forms/input-field";
import { SelectField } from "@/components/forms/select-field";
import { TextAreaField } from "@/components/forms/textarea-field";
import { DatePicker } from "@/components/forms/date-picker";
import { createProjectAction } from "@/features/projects/actions";
import { projectSchema } from "@/features/projects/schemas";
import {
  CheckboxListField,
  FormActions,
  FormError,
  FormSection,
  OptionalSection,
  ParticipantsField,
  RequiredNote,
  VisibilityField,
} from "@/features/quick-actions/components/form-fields";
import {
  PROJECT_CATEGORY_OPTIONS,
  PROJECT_STATUS_OPTIONS,
} from "@/features/quick-actions/config/options";
import { useCreationForm } from "@/features/quick-actions/hooks/use-creation-form";
import { useGoalOptions } from "@/features/quick-actions/hooks/use-lookups";
import { todayIsoDate } from "@/features/quick-actions/schemas/shared";
import type { CreationFormProps } from "@/features/quick-actions/types/quick-actions";

export function ProjectForm({ onSuccess, onCancel }: CreationFormProps) {
  const goals = useGoalOptions();
  const f = useCreationForm({
    schema: projectSchema,
    defaults: () => ({
      name: "",
      description: "",
      category: "home" as const,
      startDate: todayIsoDate(),
      targetDate: "",
      participantIds: [],
      linkedGoalIds: [],
      status: "planning" as const,
      visibility: "shared" as const,
    }),
    submit: createProjectAction,
    invalidate: ["projects", "lookups"],
    successMessage: "Project created",
    successDescription: "You can now link goals, savings targets, and milestones to it.",
    onSuccess,
  });
  const v = f.values;

  return (
    <form onSubmit={f.handleSubmit} noValidate className="space-y-6">
      <RequiredNote />
      <FormError message={f.serverError} />

      <FormSection title="Project overview">
        <InputField
          label="Project name"
          required
          placeholder="e.g. Moving into our apartment"
          value={v.name}
          onChange={f.onInput("name")}
          error={f.errors.name}
          disabled={f.isPending}
        />
        <TextAreaField
          label="Description"
          optional
          rows={3}
          placeholder="What are you organising together?"
          value={v.description}
          onChange={f.onInput("description")}
          disabled={f.isPending}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            label="Category"
            value={v.category}
            onValueChange={f.onSelect("category")}
            options={PROJECT_CATEGORY_OPTIONS}
            disabled={f.isPending}
          />
          <SelectField
            label="Status"
            value={v.status}
            onValueChange={f.onSelect("status")}
            options={PROJECT_STATUS_OPTIONS}
            disabled={f.isPending}
          />
        </div>
      </FormSection>

      <FormSection title="Timeline & privacy">
        <div className="grid gap-4 sm:grid-cols-2">
          <DatePicker
            label="Start date"
            optional
            clearable
            value={v.startDate}
            onValueChange={(d) => f.setValue("startDate", d)}
            error={f.errors.startDate}
            disabled={f.isPending}
          />
          <DatePicker
            label="Target date"
            optional
            clearable
            value={v.targetDate}
            onValueChange={(d) => f.setValue("targetDate", d)}
            error={f.errors.targetDate}
            disabled={f.isPending}
          />
        </div>

        <VisibilityField
          value={v.participantIds.length > 0 ? "shared" : v.visibility}
          onChange={(next) => f.setValue("visibility", next)}
          lockedToShared={v.participantIds.length > 0}
          lockReason="Projects with participants are shared so both partners can follow along."
          error={f.errors.visibility}
        />
      </FormSection>

      <OptionalSection title="Participants & linked goals" hint="Optional">
        <ParticipantsField
          value={v.participantIds}
          onChange={(ids) =>
            f.patch({
              participantIds: ids,
              visibility: ids.length > 0 ? "shared" : v.visibility,
            })
          }
        />
        <CheckboxListField
          legend="Linked goals"
          options={goals.data ?? []}
          value={v.linkedGoalIds}
          onChange={(ids) => f.setValue("linkedGoalIds", ids)}
          loading={goals.isLoading}
          emptyText="No active goals yet. You can link goals anytime later."
        />
      </OptionalSection>

      <FormActions
        onCancel={onCancel}
        pending={f.isPending}
        submitLabel="Create project"
        pendingLabel="Creating project…"
      />
    </form>
  );
}
