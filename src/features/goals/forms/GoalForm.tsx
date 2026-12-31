"use client";

import { Plus, X } from "lucide-react";
import { AppButton } from "@/components/ui/app-button";
import { IconButton } from "@/components/ui/icon-button";
import { InputField } from "@/components/forms/input-field";
import { SelectField } from "@/components/forms/select-field";
import { TextAreaField } from "@/components/forms/textarea-field";
import { DatePicker } from "@/components/forms/date-picker";
import { RadioGroup, RadioGroupItem } from "@/components/forms/radio-group";
import { PersonSelector } from "@/components/shared/person-selector";
import { createGoalAction } from "@/features/goals/actions";
import {
  goalSchema,
  type GoalMilestoneInput,
} from "@/features/goals/schemas";
import {
  FormActions,
  FormError,
  FormSection,
  OptionalSection,
  RequiredNote,
  VisibilityField,
} from "@/features/quick-actions/components/form-fields";
import {
  CATEGORY_OPTIONS,
  GOAL_STATUS_OPTIONS,
  HEALTH_OPTIONS,
  PRIORITY_OPTIONS,
} from "@/features/quick-actions/config/options";
import { useCreationForm } from "@/features/quick-actions/hooks/use-creation-form";
import { useMemberOptions } from "@/features/quick-actions/hooks/use-lookups";
import { todayIsoDate } from "@/features/quick-actions/schemas/shared";
import type { CreationFormProps } from "@/features/quick-actions/types/quick-actions";

export function GoalForm({ onSuccess, onCancel }: CreationFormProps) {
  const membersQuery = useMemberOptions();
  const members = membersQuery.data ?? [];
  const selfMember = members.find((m) => m.isSelf);
  const partnerMember = members.find((m) => !m.isSelf);

  const f = useCreationForm({
    schema: goalSchema,
    defaults: () => ({
      title: "",
      description: "",
      category: "personal_development" as const,
      ownership: "personal" as const,
      participantIds: [] as string[],
      desiredOutcome: "",
      goalType: "qualitative" as const,
      targetValue: "",
      unit: "",
      startDate: todayIsoDate(),
      targetDate: "",
      priority: "medium" as const,
      status: "not_started" as const,
      health: "on_track" as const,
      milestones: [] as GoalMilestoneInput[],
      visibility: "private" as const,
    }),
    submit: createGoalAction,
    invalidate: ["goals", "lookups"],
    successMessage: "Goal created",
    successDescription:
      "You can revisit and update milestones anytime on the Goals page.",
    onSuccess,
  });
  const v = f.values;

  const milestoneResponsibilityOptions = [
    {
      value: "shared",
      label: partnerMember
        ? `Both (${selfMember?.name ?? "Me"} & ${partnerMember.name})`
        : "Shared responsibility",
    },
    ...(selfMember
      ? [{ value: `user:${selfMember.id}`, label: `${selfMember.name} (Me)` }]
      : []),
    ...(partnerMember
      ? [{ value: `user:${partnerMember.id}`, label: partnerMember.name }]
      : []),
  ];

  function updateMilestone(
    index: number,
    patch: Partial<GoalMilestoneInput>,
  ) {
    f.setValue(
      "milestones",
      v.milestones.map((item, idx) =>
        idx === index ? { ...item, ...patch } : item,
      ),
    );
  }

  return (
    <form onSubmit={f.handleSubmit} noValidate className="space-y-6">
      <RequiredNote />
      <FormError message={f.serverError} />

      <FormSection title="Who is this goal for?">
        <PersonSelector
          members={members.length > 0 ? members : undefined}
          value={v.ownership}
          disabled={f.isPending}
          onChange={(ownership, partnerIds) => {
            f.patch({
              ownership,
              participantIds: partnerIds,
              visibility: ownership === "shared" ? "shared" : v.visibility,
            });
          }}
        />
      </FormSection>

      <FormSection title="Goal basics">
        <InputField
          label="Goal title"
          required
          placeholder={
            v.ownership === "shared"
              ? "e.g. Prepare for our Master's programmes"
              : "e.g. Rebuild unhurried weekday morning prayer rhythm"
          }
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

        <SelectField
          label="Category"
          value={v.category}
          onValueChange={f.onSelect("category")}
          options={CATEGORY_OPTIONS}
          disabled={f.isPending}
        />
      </FormSection>

      <FormSection
        title="Progress update method"
        description="Qualitative goals focus on steady practice without forcing numerical percentages."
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
            <RadioGroupItem
              value="qualitative"
              id="goal-type-qual"
              className="mt-0.5"
            />
            <span>
              <span className="block text-sm font-medium text-text-primary">
                Qualitative practice
              </span>
              <span className="block text-xs text-text-secondary">
                Reflected through notes and milestones
              </span>
            </span>
          </label>
          <label className="flex min-h-11 cursor-pointer items-start gap-2.5 rounded-lg border border-border bg-surface p-3.5 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary-subtle/40">
            <RadioGroupItem
              value="measurable"
              id="goal-type-meas"
              className="mt-0.5"
            />
            <span>
              <span className="block text-sm font-medium text-text-primary">
                Measurable target
              </span>
              <span className="block text-xs text-text-secondary">
                Track a concrete count or target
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

      <FormSection
        title="Milestones & responsibilities"
        description={
          v.ownership === "shared"
            ? "Assign each milestone to one person or share responsibility together — never a competition."
            : "Break your goal into calm, concrete checkpoints."
        }
      >
        <div className="space-y-2.5">
          {v.milestones.map((ms, index) => {
            const selectVal =
              ms.responsibleMode === "user" && ms.responsibleUserId
                ? `user:${ms.responsibleUserId}`
                : "shared";

            return (
              <div
                key={index}
                className="flex flex-col gap-2 rounded-lg border border-border bg-background p-3 sm:flex-row sm:items-start"
              >
                <div className="flex-1">
                  <InputField
                    label={`Milestone ${index + 1}`}
                    hideLabel
                    placeholder="e.g. Research universities or prepare documents"
                    value={ms.title}
                    disabled={f.isPending}
                    onChange={(e) =>
                      updateMilestone(index, { title: e.target.value })
                    }
                  />
                </div>

                {v.ownership === "shared" ? (
                  <div className="sm:w-52">
                    <SelectField
                      label={`Responsible for milestone ${index + 1}`}
                      hideLabel
                      value={selectVal}
                      disabled={f.isPending}
                      onValueChange={(next) => {
                        if (next.startsWith("user:")) {
                          updateMilestone(index, {
                            responsibleMode: "user",
                            responsibleUserId: next.slice(5),
                          });
                        } else {
                          updateMilestone(index, {
                            responsibleMode: "shared",
                            responsibleUserId: "",
                          });
                        }
                      }}
                      options={milestoneResponsibilityOptions}
                    />
                  </div>
                ) : null}

                <IconButton
                  label={`Remove milestone ${index + 1}`}
                  disabled={f.isPending}
                  onClick={() =>
                    f.setValue(
                      "milestones",
                      v.milestones.filter((_, idx) => idx !== index),
                    )
                  }
                >
                  <X className="size-4" />
                </IconButton>
              </div>
            );
          })}

          <AppButton
            type="button"
            variant="ghost"
            size="sm"
            leftIcon={<Plus />}
            disabled={f.isPending}
            onClick={() =>
              f.setValue("milestones", [
                ...v.milestones,
                {
                  title: "",
                  responsibleMode: v.ownership === "shared" ? "shared" : "user",
                  responsibleUserId:
                    v.ownership === "shared" ? "" : (selfMember?.id ?? ""),
                },
              ])
            }
          >
            Add milestone
          </AppButton>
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
          lockReason="Shared goals are visible to both partners and either of you can contribute updates."
          error={f.errors.visibility}
        />
      </FormSection>

      <OptionalSection
        title="Priority, status & pace"
        hint="Initial priority, status, and health"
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
