"use client";

import { InputField } from "@/components/forms/input-field";
import { SelectField } from "@/components/forms/select-field";
import { TextAreaField } from "@/components/forms/textarea-field";
import { DatePicker } from "@/components/forms/date-picker";
import { InlineMessage } from "@/components/feedback/inline-message";
import { PersonSelector } from "@/components/shared/person-selector";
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
} from "@/features/quick-actions/config/options";
import { useCreationForm } from "@/features/quick-actions/hooks/use-creation-form";
import {
  useMemberOptions,
  useProjectOptions,
} from "@/features/quick-actions/hooks/use-lookups";
import type { CreationFormProps } from "@/features/quick-actions/types/quick-actions";

export function SavingsGoalForm({ onSuccess, onCancel }: CreationFormProps) {
  const projects = useProjectOptions();
  const members = useMemberOptions();

  const f = useCreationForm({
    schema: savingsGoalSchema,
    defaults: () => ({
      name: "",
      description: "",
      targetAmount: "",
      currency: "NGN" as const,
      targetDate: "",
      ownership: "shared" as const,
      participantIds: [] as string[],
      contributionArrangement: "flexible" as const,
      projectId: "",
      visibility: "shared" as const,
    }),
    submit: createSavingsGoalAction,
    invalidate: ["savings_goals", "lookups"],
    successMessage: "Savings goal created",
    successDescription:
      "You can record contributions, withdrawals, and adjustments on the Plans & Savings page.",
    onSuccess,
  });
  const v = f.values;

  return (
    <form onSubmit={f.handleSubmit} noValidate className="space-y-6">
      <RequiredNote />
      <FormError message={f.serverError} />

      <FormSection title="Who is this savings goal for?">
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

      <FormSection title="Savings target">
        <InputField
          label="Savings goal name"
          required
          placeholder="e.g. Wedding Fund or apartment deposit"
          value={v.name}
          onChange={f.onInput("name")}
          error={f.errors.name}
          disabled={f.isPending}
        />

        <TextAreaField
          label="Description"
          optional
          rows={3}
          placeholder="What are you saving towards?"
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
            placeholder="e.g. 15000000"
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

      <FormSection title="Contribution arrangement & privacy">
        {v.ownership === "shared" ? (
          <SelectField
            label="Contribution arrangement"
            value={v.contributionArrangement}
            onValueChange={f.onSelect("contributionArrangement")}
            options={ARRANGEMENT_OPTIONS}
            disabled={f.isPending}
          />
        ) : null}

        <VisibilityField
          value={v.ownership === "shared" ? "shared" : v.visibility}
          onChange={(next) => f.setValue("visibility", next)}
          lockedToShared={v.ownership === "shared"}
          lockReason="Shared savings goals and their contribution ledgers are visible to both partners. Personal savings goals stay separate."
          error={f.errors.visibility}
        />

        <InlineMessage tone="info" title="Audited record-keeping">
          Recording a contribution logs your financial history without claiming
          a bank transfer occurred. Contributions, withdrawals, and adjustments
          maintain an immutable audit trail on your Plans &amp; Savings page.
        </InlineMessage>
      </FormSection>

      <OptionalSection title="Link to a project" hint="Optional (e.g. Wedding plan)">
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
