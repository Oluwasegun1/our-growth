"use client";

import { InputField } from "@/components/forms/input-field";
import { SelectField } from "@/components/forms/select-field";
import { TextAreaField } from "@/components/forms/textarea-field";
import { DatePicker } from "@/components/forms/date-picker";
import { InlineMessage } from "@/components/feedback/inline-message";
import { createWeddingPlanAction } from "@/features/wedding/actions";
import { weddingSchema } from "@/features/wedding/schemas";
import {
  FormActions,
  FormError,
  FormSection,
  OptionalSection,
  RequiredNote,
} from "@/features/quick-actions/components/form-fields";
import {
  CURRENCY_OPTIONS,
  WEDDING_TYPE_OPTIONS,
} from "@/features/quick-actions/config/options";
import { useCreationForm } from "@/features/quick-actions/hooks/use-creation-form";
import type { CreationFormProps } from "@/features/quick-actions/types/quick-actions";

const WEDDING_MODULES = [
  "Budget and expenses",
  "Guest list",
  "Vendors",
  "Tasks and responsibilities",
  "Timeline and milestones",
  "Payments and deposits",
  "Documents and receipts",
  "Decisions and notes",
] as const;

export function WeddingPlanForm({ onSuccess, onCancel }: CreationFormProps) {
  const f = useCreationForm({
    schema: weddingSchema,
    defaults: () => ({
      name: "",
      weddingDate: "",
      weddingType: "traditional" as const,
      estimatedBudget: "",
      currency: "NGN" as const,
      location: "",
      expectedGuests: "",
      description: "",
    }),
    submit: createWeddingPlanAction,
    invalidate: ["projects", "lookups"],
    successMessage: "Wedding plan started",
    successDescription: "Keep it calm — add budget, guests, and vendors progressively.",
    onSuccess,
  });
  const v = f.values;

  return (
    <form onSubmit={f.handleSubmit} noValidate className="space-y-6">
      <RequiredNote />
      <FormError message={f.serverError} />

      <FormSection
        title="Start with the essentials"
        description="Details like vendors, guest lists, and deposits can be added later as plans take shape."
      >
        <InputField
          label="Wedding name"
          required
          placeholder="e.g. Ada & Tobi Wedding"
          value={v.name}
          onChange={f.onInput("name")}
          error={f.errors.name}
          disabled={f.isPending}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <DatePicker
            label="Wedding date"
            optional
            clearable
            value={v.weddingDate}
            onValueChange={(d) => f.setValue("weddingDate", d)}
            disabled={f.isPending}
          />
          <SelectField
            label="Wedding type"
            value={v.weddingType}
            onValueChange={f.onSelect("weddingType")}
            options={WEDDING_TYPE_OPTIONS}
            disabled={f.isPending}
          />
        </div>

        <InputField
          label="Location"
          optional
          placeholder="City or venue (if known)"
          value={v.location}
          onChange={f.onInput("location")}
          disabled={f.isPending}
        />
      </FormSection>

      <OptionalSection title="Initial estimate & notes" hint="Budget, currency, and expected guests">
        <div className="grid gap-4 sm:grid-cols-3">
          <InputField
            label="Estimated budget"
            optional
            type="number"
            inputMode="decimal"
            min="1"
            step="any"
            placeholder="e.g. 5000000"
            value={v.estimatedBudget}
            onChange={f.onInput("estimatedBudget")}
            error={f.errors.estimatedBudget}
            disabled={f.isPending}
          />
          <SelectField
            label="Currency"
            value={v.currency}
            onValueChange={f.onSelect("currency")}
            options={CURRENCY_OPTIONS}
            disabled={f.isPending}
          />
          <InputField
            label="Expected guests"
            optional
            type="number"
            inputMode="numeric"
            min="1"
            placeholder="e.g. 150"
            value={v.expectedGuests}
            onChange={f.onInput("expectedGuests")}
            error={f.errors.expectedGuests}
            disabled={f.isPending}
          />
        </div>

        <TextAreaField
          label="Description"
          optional
          rows={3}
          placeholder="Notes about the vision or priorities for the day"
          value={v.description}
          onChange={f.onInput("description")}
          disabled={f.isPending}
        />
      </OptionalSection>

      <InlineMessage tone="info" title="Shared by default · Progressive planning">
        Wedding plans are always shared with your partner. Dedicated sections for{" "}
        {WEDDING_MODULES.join(", ").toLowerCase()} are planned on top of this
        wedding project record in a follow-up milestone.
      </InlineMessage>

      <FormActions
        onCancel={onCancel}
        pending={f.isPending}
        submitLabel="Start wedding plan"
        pendingLabel="Saving plan…"
      />
    </form>
  );
}
