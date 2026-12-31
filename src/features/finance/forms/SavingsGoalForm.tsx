"use client";

import { InputField } from "@/components/forms/input-field";
import { SelectField } from "@/components/forms/select-field";
import { TextAreaField } from "@/components/forms/textarea-field";
import { DatePicker } from "@/components/forms/date-picker";
import { InlineMessage } from "@/components/feedback/inline-message";
import { createSavingsGoalAction } from "@/features/finance/actions";
import { savingsGoalSchema } from "@/features/finance/schemas";
import {
  FormActions,
  FormError,
  FormSection,
  OptionalSection,
  RequiredNote,
  VisibilityField,
} from "@/features/quick-actions/components/form-fields";
import {
  ARRANGEMENT_OPTIONS,
  CURRENCY_OPTIONS,
  OWNERSHIP_OPTIONS,
} from "@/features/quick-actions/config/options";
import { useCreationForm } from "@/features/quick-actions/hooks/use-creation-form";
import { useProjectOptions } from "@/features/quick-actions/hooks/use-lookups";
import type { CreationFormProps } from "@/features/quick-actions/types/quick-actions";

export function SavingsGoalForm({ onSuccess, onCancel }: CreationFormProps) {
  const projects = useProjectOptions();
  const f = useCreationForm({
    schema: savingsGoalSchema,
    defaults: () => ({
      name: "",
      description: "",
      targetAmount: "",
      currency: "NGN" as const,
      targetDate: "",
      ownership: "shared" as const,
      contributionArrangement: "flexible" as const,
      projectId: "",
      visibility: "shared" as const,
    }),
    submit: createSavingsGoalAction,
    invalidate: ["savings_goals", "lookups"],
    successMessage: "Savings goal created",
    successDescription:
      "Recording a contribution later logs intent without claiming a bank transfer occurred.",
    onSuccess,
  });
  const v = f.values;

  return (
    <form onSubmit={f.handleSubmit} noValidate className="space-y-6">
      <RequiredNote />
      <FormError message={f.serverError} />

      <FormSection title="Savings target">
        <InputField
          label="Savings goal name"
          required
          placeholder="e.g. Emergency cushion or apartment deposit"
          value={v.name}
          onChange={f.onInput("name")}
          error={f.errors.name}
          disabled={f.isPending}
        />

        <TextAreaField
          label="Description"
          optional
          rows={3}
          placeholder="What are you saving towards together?"
          value={v.description}
          onChange={f.onInput("description")}
          disabled={f.isPending}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <InputField
            label="Target amount"
            required
            type="number"
            inputMode="decimal"
            min="1"
            step="any"
            placeholder="e.g. 2500000"
            value={v.targetAmount}
            onChange={f.onInput("targetAmount")}
            error={f.errors.targetAmount}
            disabled={f.isPending}
          />
          <SelectField
            label="Currency"
            value={v.currency}
            onValueChange={f.onSelect("currency")}
            options={CURRENCY_OPTIONS}
            disabled={f.isPending}
          />
        </div>

        <DatePicker
          label="Target date"
          optional
          clearable
          value={v.targetDate}
          onValueChange={(d) => f.setValue("targetDate", d)}
          disabled={f.isPending}
        />
      </FormSection>

      <FormSection title="Ownership & privacy">
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            label="Goal ownership"
            value={v.ownership}
            onValueChange={(next) =>
              f.patch({
                ownership: next as "personal" | "shared",
                visibility: next === "shared" ? "shared" : v.visibility,
              })
            }
            options={OWNERSHIP_OPTIONS}
            disabled={f.isPending}
          />
          <SelectField
            label="Contribution arrangement"
            value={v.contributionArrangement}
            onValueChange={f.onSelect("contributionArrangement")}
            options={ARRANGEMENT_OPTIONS}
            disabled={f.isPending}
          />
        </div>

        <VisibilityField
          value={v.ownership === "shared" ? "shared" : v.visibility}
          onChange={(next) => f.setValue("visibility", next)}
          lockedToShared={v.ownership === "shared"}
          lockReason="Shared savings goals are visible to both partners."
          error={f.errors.visibility}
        />

        <InlineMessage tone="info" title="Record-keeping only">
          Our Growth tracks your savings plan calmly — it never connects to bank
          accounts or claims money has been transferred. Contributions and
          adjustments are planned as an audited ledger in a follow-up update.
        </InlineMessage>
      </FormSection>

      <OptionalSection title="Link to a shared project" hint="Optional">
        <SelectField
          label="Linked project"
          optional
          value={v.projectId || "none"}
          onValueChange={(next) =>
            f.setValue("projectId", next === "none" ? "" : next)
          }
          loading={projects.isLoading}
          options={[
            { value: "none", label: "No linked project" },
            ...(projects.data ?? []),
          ]}
        />
      </OptionalSection>

      <FormActions
        onCancel={onCancel}
        pending={f.isPending}
        submitLabel="Create savings goal"
        pendingLabel="Saving goal…"
      />
    </form>
  );
}
