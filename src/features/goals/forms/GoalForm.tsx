"use client";

import { InputField } from "@/components/forms/input-field";
import { SelectField } from "@/components/forms/select-field";
import { TextAreaField } from "@/components/forms/textarea-field";
import { DatePicker } from "@/components/forms/date-picker";
import { RadioGroup, RadioGroupItem } from "@/components/forms/radio-group";
import { Label } from "@/components/ui/label";
import { createGoalAction } from "@/features/goals/actions";
import { goalSchema } from "@/features/goals/schemas";
import {
  FormActions,
  FormError,
  FormSection,
  OptionalSection,
  RequiredNote,
  StringListEditor,
  VisibilityField,
} from "@/features/quick-actions/components/form-fields";
import {
  CATEGORY_OPTIONS,
  GOAL_STATUS_OPTIONS,
  HEALTH_OPTIONS,
  OWNERSHIP_OPTIONS,
  PRIORITY_OPTIONS,
} from "@/features/quick-actions/config/options";
import { useCreationForm } from "@/features/quick-actions/hooks/use-creation-form";
import { todayIsoDate } from "@/features/quick-actions/schemas/shared";
import type { CreationFormProps } from "@/features/quick-actions/types/quick-actions";

export function GoalForm({ onSuccess, onCancel }: CreationFormProps) {
  const f = useCreationForm({
    schema: goalSchema,
    defaults: () => ({
      title: "",
      description: "",
      category: "personal_development" as const,
      ownership: "personal" as const,
      desiredOutcome: "",
      goalType: "qualitative" as const,
      targetValue: "",
      unit: "",
      startDate: todayIsoDate(),
      targetDate: "",
      priority: "medium" as const,
      status: "not_started" as const,
      health: "on_track" as const,
      milestones: [],
      visibility: "private" as const,
    }),
    submit: createGoalAction,
    invalidate: ["goals", "lookups"],
    successMessage: "Goal created",
    successDescription: "You can revisit and refine it anytime on the Goals page.",
    onSuccess,
  });
  const v = f.values;

  return (
    <form onSubmit={f.handleSubmit} noValidate className="space-y-6">
      <RequiredNote />
      <FormError message={f.serverError} />

      <FormSection title="Goal basics">
        <InputField
          label="Goal title"
          required
          placeholder="e.g. Complete Master's degree applications calmly"
          value={v.title}
          onChange={f.onInput("title")}
          error={f.errors.title}
          disabled={f.isPending}
        />

        <TextAreaField
          label="Description"
          optional
          placeholder="Why does this goal matter in this season?"
          value={v.description}
          onChange={f.onInput("description")}
          error={f.errors.description}
          disabled={f.isPending}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            label="Category"
            value={v.category}
            onValueChange={f.onSelect("category")}
            options={CATEGORY_OPTIONS}
            disabled={f.isPending}
          />
          <SelectField
            label="Ownership"
            value={v.ownership}
            onValueChange={(next) => {
              f.patch({
                ownership: next as "personal" | "shared",
                visibility: next === "shared" ? "shared" : v.visibility,
              });
            }}
            options={OWNERSHIP_OPTIONS}
            disabled={f.isPending}
          />
        </div>
      </FormSection>

      <FormSection
        title="How should we track this goal?"
        description="Qualitative goals focus on steady practice without forcing a percentage."
      >
        <RadioGroup
          value={v.goalType}
          onValueChange={(next) =>
            f.patch({
              goalType: next as "qualitative" | "measurable",
              targetValue: next === "qualitative" ? "" : v.targetValue,
            })
          }
          className="grid gap-2.5 sm:grid-cols-2"
        >
          <label className="flex min-h-11 cursor-pointer items-start gap-2.5 rounded-lg border border-border bg-surface p-3.5 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary-subtle/40">
            <RadioGroupItem value="qualitative" id="goal-type-qual" className="mt-0.5" />
            <span>
              <span className="block text-sm font-medium text-text-primary">
                Qualitative practice
              </span>
              <span className="block text-xs text-text-secondary">
                No forced numerical percentage
              </span>
            </span>
          </label>
          <label className="flex min-h-11 cursor-pointer items-start gap-2.5 rounded-lg border border-border bg-surface p-3.5 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary-subtle/40">
            <RadioGroupItem value="measurable" id="goal-type-meas" className="mt-0.5" />
            <span>
              <span className="block text-sm font-medium text-text-primary">
                Measurable target
              </span>
              <span className="block text-xs text-text-secondary">
                Track a concrete count or milestone
              </span>
            </span>
          </label>
        </RadioGroup>

        {v.goalType === "measurable" ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <InputField
              label="Target value"
              required
              type="number"
              inputMode="decimal"
              min="0.01"
              step="any"
              placeholder="e.g. 6"
              value={v.targetValue}
              onChange={f.onInput("targetValue")}
              error={f.errors.targetValue}
              disabled={f.isPending}
            />
            <InputField
              label="Unit"
              optional
              placeholder="e.g. books, applications, hours"
              value={v.unit}
              onChange={f.onInput("unit")}
              error={f.errors.unit}
              disabled={f.isPending}
            />
          </div>
        ) : null}

        <TextAreaField
          label="Desired outcome"
          optional
          rows={2}
          placeholder="What will feel different or completed when you reach this?"
          value={v.desiredOutcome}
          onChange={f.onInput("desiredOutcome")}
          error={f.errors.desiredOutcome}
          disabled={f.isPending}
        />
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
          lockReason="Shared goals are visible to both partners in your workspace."
          error={f.errors.visibility}
        />
      </FormSection>

      <OptionalSection
        title="Milestones & initial status"
        hint="Priority, status, health, and milestone checkpoints"
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <SelectField
            label="Priority"
            value={v.priority}
            onValueChange={f.onSelect("priority")}
            options={PRIORITY_OPTIONS}
            disabled={f.isPending}
          />
          <SelectField
            label="Status"
            value={v.status}
            onValueChange={f.onSelect("status")}
            options={GOAL_STATUS_OPTIONS}
            disabled={f.isPending}
          />
          <SelectField
            label="Health"
            value={v.health}
            onValueChange={f.onSelect("health")}
            options={HEALTH_OPTIONS}
            disabled={f.isPending}
          />
        </div>

        <div className="pt-1">
          <Label className="sr-only">Milestones</Label>
          <StringListEditor
            legend="Milestones"
            itemLabel="Milestone"
            addLabel="Add milestone"
            placeholder="e.g. Confirm two academic references"
            value={v.milestones}
            onChange={(next) => f.setValue("milestones", next)}
          />
        </div>
      </OptionalSection>

      <FormActions
        onCancel={onCancel}
        pending={f.isPending}
        submitLabel="Create goal"
        pendingLabel="Creating goal…"
      />
    </form>
  );
}
