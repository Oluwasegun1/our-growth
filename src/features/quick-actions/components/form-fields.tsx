"use client";

import * as React from "react";
import { ChevronDown, Plus, X } from "lucide-react";
import { AppButton } from "@/components/ui/app-button";
import { IconButton } from "@/components/ui/icon-button";
import { Checkbox } from "@/components/forms/checkbox";
import { DatePicker } from "@/components/forms/date-picker";
import { InputField } from "@/components/forms/input-field";
import { SelectField } from "@/components/forms/select-field";
import { Label } from "@/components/ui/label";
import { InlineMessage } from "@/components/feedback/inline-message";
import { VisibilityControl } from "@/components/shared/visibility-control";
import { cn } from "@/lib/utils";
import {
  INTERVAL_UNIT_OPTIONS,
  RECURRENCE_HORIZON_OPTIONS,
  RECURRENCE_OPTIONS,
  WEEKDAY_LABELS,
} from "@/features/quick-actions/config/options";
import {
  useGoalOptions,
  useMemberOptions,
} from "@/features/quick-actions/hooks/use-lookups";
import type { RecurrenceValues } from "@/features/quick-actions/schemas/shared";
import type { SelectOption } from "@/features/quick-actions/types/quick-actions";
import type { VisibilityScope } from "@/types/domain";

export function FormSection({
  title,
  description,
  children,
}: {
  title?: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-4">
      {title ? (
        <div className="space-y-0.5">
          <h3 className="font-serif text-base font-medium text-text-primary">
            {title}
          </h3>
          {description ? (
            <p className="type-caption text-text-secondary">{description}</p>
          ) : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function RequiredNote() {
  return (
    <p className="type-caption text-text-muted">
      Fields marked <span className="text-danger">*</span> are required.
    </p>
  );
}

/** Progressive disclosure for optional or advanced fields. */
export function OptionalSection({
  title,
  hint,
  defaultOpen = false,
  forceOpen = false,
  children,
}: {
  title: string;
  hint?: string;
  defaultOpen?: boolean;
  forceOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(defaultOpen || forceOpen);
  const isOpen = open || forceOpen;
  const panelId = React.useId();
  return (
    <div className="rounded-lg border border-border">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3.5 py-2 text-left focus-visible:outline-2 focus-visible:outline-ring"
      >
        <span>
          <span className="block text-sm font-medium text-text-primary">
            {title}
          </span>
          {hint ? (
            <span className="block text-xs text-text-secondary">{hint}</span>
          ) : null}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "size-4 shrink-0 text-text-muted transition-transform duration-[160ms]",
            isOpen && "rotate-180",
          )}
        />
      </button>
      <div
        id={panelId}
        hidden={!isOpen}
        className="space-y-4 border-t border-border px-3.5 py-4"
      >
        {children}
      </div>
    </div>
  );
}

export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <InlineMessage tone="error" title="Couldn't save">
      {message}
    </InlineMessage>
  );
}

export function FormActions({
  onCancel,
  pending,
  submitLabel,
  pendingLabel = "Saving…",
  disabled = false,
}: {
  onCancel: () => void;
  pending: boolean;
  submitLabel: string;
  pendingLabel?: string;
  disabled?: boolean;
}) {
  return (
    <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
      <AppButton
        type="button"
        variant="outline"
        fullWidthOnMobile
        disabled={pending}
        onClick={onCancel}
      >
        Cancel
      </AppButton>
      <AppButton
        type="submit"
        fullWidthOnMobile
        loading={pending}
        loadingText={pendingLabel}
        disabled={disabled}
      >
        {submitLabel}
      </AppButton>
    </div>
  );
}

export function VisibilityField({
  value,
  onChange,
  lockedToShared = false,
  lockReason,
  error,
}: {
  value: VisibilityScope;
  onChange: (value: VisibilityScope) => void;
  lockedToShared?: boolean;
  lockReason?: string;
  error?: string;
}) {
  return (
    <div className="space-y-1.5">
      {lockedToShared ? (
        <div className="space-y-2">
          <span className="text-sm font-medium text-text-primary">
            Visibility
          </span>
          <div>
            <VisibilityControl value="shared" readOnly />
          </div>
          <p className="type-caption text-text-secondary">
            {lockReason ?? "This is shared with your partner."}
          </p>
        </div>
      ) : (
        <VisibilityControl
          showLabel
          label="Visibility"
          value={value}
          onChange={onChange}
        />
      )}
      {error ? (
        <p role="alert" className="type-caption text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function CheckboxListField({
  legend,
  options,
  value,
  onChange,
  emptyText,
  loading = false,
  errorText,
  helpText,
}: {
  legend: string;
  options: readonly SelectOption[];
  value: string[];
  onChange: (next: string[]) => void;
  emptyText: string;
  loading?: boolean;
  errorText?: string | null;
  helpText?: string;
}) {
  const baseId = React.useId();
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium text-text-primary">
        {legend}
      </legend>
      {loading ? (
        <p className="type-caption text-text-muted">Loading…</p>
      ) : errorText ? (
        <p role="alert" className="type-caption text-danger">
          {errorText}
        </p>
      ) : options.length === 0 ? (
        <p className="type-caption text-text-secondary">{emptyText}</p>
      ) : (
        <ul className="space-y-1">
          {options.map((opt, index) => {
            const id = `${baseId}-${index}`;
            const checked = value.includes(opt.value);
            return (
              <li key={opt.value}>
                <div className="flex min-h-11 items-center gap-3 rounded-md px-1">
                  <Checkbox
                    id={id}
                    checked={checked}
                    onCheckedChange={(next) =>
                      onChange(
                        next === true
                          ? [...value, opt.value]
                          : value.filter((v) => v !== opt.value),
                      )
                    }
                  />
                  <Label htmlFor={id} className="flex-1 cursor-pointer py-2">
                    {opt.label}
                  </Label>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {helpText ? (
        <p className="type-caption text-text-secondary">{helpText}</p>
      ) : null}
    </fieldset>
  );
}

export function LinkedGoalField({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (goalId: string) => void;
  disabled?: boolean;
}) {
  const goals = useGoalOptions();
  return (
    <SelectField
      label="Linked goal"
      optional
      value={value || "none"}
      onValueChange={(v) => onChange(v === "none" ? "" : v)}
      disabled={disabled}
      loading={goals.isLoading}
      options={[
        { value: "none", label: "No linked goal" },
        ...(goals.data ?? []),
      ]}
      helpText={
        goals.isError
          ? "Goals couldn't be loaded. You can still save without linking."
          : "Connect this to a goal so progress rolls up in one place."
      }
    />
  );
}

export function ParticipantsField({
  value,
  onChange,
  legend = "Participants",
}: {
  value: string[];
  onChange: (ids: string[]) => void;
  legend?: string;
}) {
  const members = useMemberOptions();
  const others = (members.data ?? []).filter((m) => !m.isSelf);
  return (
    <CheckboxListField
      legend={legend}
      options={others.map((m) => ({ value: m.id, label: m.name }))}
      value={value}
      onChange={onChange}
      loading={members.isLoading}
      errorText={members.isError ? "Participants couldn't be loaded." : null}
      emptyText="No partner has joined this workspace yet. Invite them from Settings → Account."
      helpText="You are included automatically. Adding a participant makes this record shared."
    />
  );
}

export function WeekdayPicker({
  value,
  onChange,
  error,
}: {
  value: number[];
  onChange: (days: number[]) => void;
  error?: string;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium text-text-primary">
        Repeat on
      </legend>
      <div className="flex flex-wrap gap-2">
        {WEEKDAY_LABELS.map((day) => {
          const selected = value.includes(day.value);
          return (
            <button
              key={day.value}
              type="button"
              aria-pressed={selected}
              aria-label={day.long}
              onClick={() =>
                onChange(
                  selected
                    ? value.filter((d) => d !== day.value)
                    : [...value, day.value],
                )
              }
              className={cn(
                "inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-md border px-2 text-xs font-medium transition-colors duration-[150ms] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                selected
                  ? "border-primary bg-primary-subtle text-primary"
                  : "border-border bg-surface text-text-secondary hover:border-border-strong",
              )}
            >
              {day.short}
            </button>
          );
        })}
      </div>
      {error ? (
        <p role="alert" className="type-caption text-danger">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}

export function RecurrenceField({
  value,
  onChange,
  errors,
  label = "Repeats",
}: {
  value: RecurrenceValues;
  onChange: (patch: Partial<RecurrenceValues>) => void;
  errors: {
    weekdays?: string;
    intervalEvery?: string;
    recurrenceUntil?: string;
  };
  label?: string;
}) {
  return (
    <div className="space-y-4">
      <SelectField
        label={label}
        value={value.recurrenceType}
        onValueChange={(v) => {
          const nextType = v as RecurrenceValues["recurrenceType"];
          const defaultHorizon =
            nextType === "week_task"
              ? "1_week"
              : nextType === "month_task"
                ? "1_month"
                : value.recurrenceHorizon;
          onChange({
            recurrenceType: nextType,
            recurrenceHorizon: defaultHorizon,
          });
        }}
        options={RECURRENCE_OPTIONS}
      />
      {value.recurrenceType === "weekdays" ? (
        <WeekdayPicker
          value={value.weekdays}
          onChange={(weekdays) => onChange({ weekdays })}
          error={errors.weekdays}
        />
      ) : null}
      {value.recurrenceType === "interval" ? (
        <div className="grid grid-cols-[1fr_1fr] gap-3">
          <InputField
            label="Every"
            type="number"
            inputMode="numeric"
            min={1}
            max={365}
            value={value.intervalEvery}
            onChange={(e) => onChange({ intervalEvery: e.target.value })}
            error={errors.intervalEvery}
          />
          <SelectField
            label="Unit"
            value={value.intervalUnit}
            onValueChange={(v) =>
              onChange({ intervalUnit: v as RecurrenceValues["intervalUnit"] })
            }
            options={INTERVAL_UNIT_OPTIONS}
          />
        </div>
      ) : null}
      {value.recurrenceType !== "once" ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <SelectField
            label="Run duration"
            value={value.recurrenceHorizon}
            onValueChange={(v) =>
              onChange({
                recurrenceHorizon:
                  v as RecurrenceValues["recurrenceHorizon"],
              })
            }
            options={RECURRENCE_HORIZON_OPTIONS}
          />
          {value.recurrenceHorizon === "until_date" ? (
            <DatePicker
              label="End date"
              value={value.recurrenceUntil}
              onValueChange={(d) => onChange({ recurrenceUntil: d })}
              error={errors.recurrenceUntil}
            />
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export function StringListEditor({
  legend,
  itemLabel,
  value,
  onChange,
  addLabel,
  placeholder,
  max = 20,
}: {
  legend: string;
  itemLabel: string;
  value: string[];
  onChange: (next: string[]) => void;
  addLabel: string;
  placeholder?: string;
  max?: number;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium text-text-primary">
        {legend}
      </legend>
      {value.map((item, index) => (
        <div key={index} className="flex items-start gap-2">
          <div className="flex-1">
            <InputField
              label={`${itemLabel} ${index + 1}`}
              hideLabel
              value={item}
              placeholder={placeholder}
              onChange={(e) =>
                onChange(
                  value.map((v, i) => (i === index ? e.target.value : v)),
                )
              }
            />
          </div>
          <IconButton
            label={`Remove ${itemLabel.toLowerCase()} ${index + 1}`}
            onClick={() => onChange(value.filter((_, i) => i !== index))}
          >
            <X className="size-4" />
          </IconButton>
        </div>
      ))}
      {value.length < max ? (
        <AppButton
          type="button"
          variant="ghost"
          size="sm"
          leftIcon={<Plus />}
          onClick={() => onChange([...value, ""])}
        >
          {addLabel}
        </AppButton>
      ) : null}
    </fieldset>
  );
}
