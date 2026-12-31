"use client";

import { useQuery } from "@tanstack/react-query";
import { InputField } from "@/components/forms/input-field";
import { SelectField } from "@/components/forms/select-field";
import { TextAreaField } from "@/components/forms/textarea-field";
import { DatePicker } from "@/components/forms/date-picker";
import { PersonSelector } from "@/components/shared/person-selector";
import { createProjectAction } from "@/features/projects/actions";
import { projectSchema } from "@/features/projects/schemas";
import {
  CheckboxListField,
  FormActions,
  FormError,
  FormSection,
  OptionalSection,
  RequiredNote,
  StringListEditor,
  VisibilityField,
} from "@/features/quick-actions/components/form-fields";
import {
  PROJECT_CATEGORY_OPTIONS,
  PROJECT_STATUS_OPTIONS,
} from "@/features/quick-actions/config/options";
import { listSavingsGoalOptionsAction } from "@/features/quick-actions/actions/lookups";
import { useCreationForm } from "@/features/quick-actions/hooks/use-creation-form";
import {
  useGoalOptions,
  useMemberOptions,
} from "@/features/quick-actions/hooks/use-lookups";
import { todayIsoDate } from "@/features/quick-actions/schemas/shared";
import type { CreationFormProps } from "@/features/quick-actions/types/quick-actions";

export function ProjectForm({ onSuccess, onCancel }: CreationFormProps) {
  const goals = useGoalOptions();
  const members = useMemberOptions();
  const savingsQuery = useQuery({
    queryKey: ["lookups", "savings_goals"],
    queryFn: async () => {
      const res = await listSavingsGoalOptionsAction();
      return res.data ?? [];
    },
  });

  const f = useCreationForm({
    schema: projectSchema,
    defaults: () => ({
      ownership: "shared" as const,
      name: "",
      description: "",
      notes: "",
      category: "home" as const,
      startDate: todayIsoDate(),
      targetDate: "",
      participantIds: [] as string[],
      linkedGoalIds: [] as string[],
      linkedSavingsGoalIds: [] as string[],
      milestones: [] as string[],
      tasks: [] as string[],
      status: "planning" as const,
      visibility: "shared" as const,
    }),
    submit: createProjectAction,
    invalidate: ["projects", "savings_goals", "lookups"],
    successMessage: "Project created",
    successDescription:
      "Open Plans & Savings anytime to track milestones, tasks, and linked financial goals.",
    onSuccess,
  });
  const v = f.values;

  return (
    <form onSubmit={f.handleSubmit} noValidate className="space-y-6">
      <RequiredNote />
      <FormError message={f.serverError} />

      <FormSection title="Who is this project for?">
        <PersonSelector
          members={members.data}
          value={v.ownership}
          disabled={f.isPending}
          onChange={(ownership, partnerIds) =>
            f.patch({
              ownership,
              participantIds: partnerIds,
              visibility: ownership === "shared" ? "shared" : "private",
            })
          }
        />
      </FormSection>

      <FormSection title="Project overview">
        <InputField
          label="Project title"
          required
          placeholder="e.g. Moving into our apartment or Postgraduate studies"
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
          value={v.ownership === "shared" ? "shared" : v.visibility}
          onChange={(next) => f.setValue("visibility", next)}
          lockedToShared={v.ownership === "shared"}
          lockReason="Shared projects are visible to both partners."
          error={f.errors.visibility}
        />
      </FormSection>

      <OptionalSection
        title="Milestones, tasks, notes & linked goals"
        hint="Connect existing goals or savings funds without duplicating records"
      >
        <StringListEditor
          legend="Milestones"
          itemLabel="Milestone"
          addLabel="Add milestone"
          placeholder="e.g. Sign lease agreement"
          value={v.milestones}
          onChange={(next) => f.setValue("milestones", next)}
        />

        <StringListEditor
          legend="Tasks"
          itemLabel="Task"
          addLabel="Add task"
          placeholder="e.g. Compare three neighbourhoods"
          value={v.tasks}
          onChange={(next) => f.setValue("tasks", next)}
        />

        <CheckboxListField
          legend="Linked goals"
          options={goals.data ?? []}
          value={v.linkedGoalIds}
          onChange={(ids) => f.setValue("linkedGoalIds", ids)}
          loading={goals.isLoading}
          emptyText="No active goals yet."
        />

        <CheckboxListField
          legend="Linked financial / savings goals"
          options={savingsQuery.data ?? []}
          value={v.linkedSavingsGoalIds}
          onChange={(ids) => f.setValue("linkedSavingsGoalIds", ids)}
          loading={savingsQuery.isLoading}
          emptyText="No savings goals created yet."
        />

        <TextAreaField
          label="Notes"
          optional
          rows={3}
          placeholder="Decisions, key contacts, or notes…"
          value={v.notes}
          onChange={f.onInput("notes")}
          disabled={f.isPending}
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
