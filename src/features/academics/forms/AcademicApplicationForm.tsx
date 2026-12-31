"use client";

import { InputField } from "@/components/forms/input-field";
import { SelectField } from "@/components/forms/select-field";
import { TextAreaField } from "@/components/forms/textarea-field";
import { DatePicker } from "@/components/forms/date-picker";
import { createAcademicApplicationAction } from "@/features/academics/actions";
import { academicApplicationSchema } from "@/features/academics/schemas";
import {
  FormActions,
  FormError,
  FormSection,
  LinkedGoalField,
  OptionalSection,
  RequiredNote,
  StringListEditor,
  VisibilityField,
} from "@/features/quick-actions/components/form-fields";
import {
  APPLICATION_STATUS_OPTIONS,
  CURRENCY_OPTIONS,
  DEGREE_OPTIONS,
} from "@/features/quick-actions/config/options";
import { useCreationForm } from "@/features/quick-actions/hooks/use-creation-form";
import type { CreationFormProps } from "@/features/quick-actions/types/quick-actions";

export function AcademicApplicationForm({
  onSuccess,
  onCancel,
}: CreationFormProps) {
  const f = useCreationForm({
    schema: academicApplicationSchema,
    defaults: () => ({
      institution: "",
      programme: "",
      degreeType: "master" as const,
      country: "",
      deadline: "",
      tuitionEstimate: "",
      tuitionCurrency: "GBP" as const,
      fundingOpportunity: "",
      status: "researching" as const,
      documentsRequired: [],
      notes: "",
      goalId: "",
      visibility: "shared" as const,
    }),
    submit: createAcademicApplicationAction,
    invalidate: ["academic_applications"],
    successMessage: "Application added",
    successDescription: "Tracked inside your academic planning records.",
    onSuccess,
  });
  const v = f.values;

  return (
    <form onSubmit={f.handleSubmit} noValidate className="space-y-6">
      <RequiredNote />
      <FormError message={f.serverError} />

      <FormSection title="Programme details">
        <div className="grid gap-4 sm:grid-cols-2">
          <InputField
            label="Institution"
            required
            placeholder="e.g. University of Edinburgh"
            value={v.institution}
            onChange={f.onInput("institution")}
            error={f.errors.institution}
            disabled={f.isPending}
          />
          <InputField
            label="Programme"
            required
            placeholder="e.g. MSc Public Policy & Data"
            value={v.programme}
            onChange={f.onInput("programme")}
            error={f.errors.programme}
            disabled={f.isPending}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <SelectField
            label="Degree type"
            value={v.degreeType}
            onValueChange={f.onSelect("degreeType")}
            options={DEGREE_OPTIONS}
            disabled={f.isPending}
          />
          <InputField
            label="Country"
            optional
            placeholder="e.g. United Kingdom"
            value={v.country}
            onChange={f.onInput("country")}
            disabled={f.isPending}
          />
          <SelectField
            label="Application status"
            value={v.status}
            onValueChange={f.onSelect("status")}
            options={APPLICATION_STATUS_OPTIONS}
            disabled={f.isPending}
          />
        </div>

        <DatePicker
          label="Application deadline"
          optional
          clearable
          value={v.deadline}
          onValueChange={(d) => f.setValue("deadline", d)}
          disabled={f.isPending}
        />
      </FormSection>

      <FormSection title="Privacy">
        <VisibilityField
          value={v.visibility}
          onChange={(next) => f.setValue("visibility", next)}
          error={f.errors.visibility}
        />
      </FormSection>

      <OptionalSection
        title="Tuition, funding & documents"
        hint="Keep everything for this application together"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <InputField
            label="Tuition estimate"
            optional
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            placeholder="e.g. 24000"
            value={v.tuitionEstimate}
            onChange={f.onInput("tuitionEstimate")}
            error={f.errors.tuitionEstimate}
            disabled={f.isPending}
          />
          <SelectField
            label="Currency"
            value={v.tuitionCurrency}
            onValueChange={f.onSelect("tuitionCurrency")}
            options={CURRENCY_OPTIONS}
            disabled={f.isPending}
          />
        </div>

        <InputField
          label="Funding or scholarship"
          optional
          placeholder="e.g. Commonwealth Scholarship, Chevening"
          value={v.fundingOpportunity}
          onChange={f.onInput("fundingOpportunity")}
          disabled={f.isPending}
        />

        <StringListEditor
          legend="Documents required"
          itemLabel="Document"
          addLabel="Add document"
          placeholder="e.g. Statement of purpose, two references"
          value={v.documentsRequired}
          onChange={(next) => f.setValue("documentsRequired", next)}
        />

        <LinkedGoalField
          value={v.goalId}
          onChange={(id) => f.setValue("goalId", id)}
          disabled={f.isPending}
        />

        <TextAreaField
          label="Notes"
          optional
          rows={4}
          placeholder="Faculty interests, questions for admissions, or reminders…"
          value={v.notes}
          onChange={f.onInput("notes")}
          disabled={f.isPending}
        />
      </OptionalSection>

      <FormActions
        onCancel={onCancel}
        pending={f.isPending}
        submitLabel="Save application"
        pendingLabel="Saving application…"
      />
    </form>
  );
}
