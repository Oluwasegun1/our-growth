"use client";

import { SelectField } from "@/components/forms/select-field";
import { DURATION_OPTIONS } from "@/features/quick-actions/config/options";

export function DurationField({
  label = "Duration",
  value,
  onChange,
  disabled,
  error,
}: {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  error?: string;
}) {
  return (
    <SelectField
      label={label}
      optional
      value={value || "unset"}
      onValueChange={(v) => onChange(v === "unset" ? "" : v)}
      disabled={disabled}
      error={error}
      options={DURATION_OPTIONS.map((opt) => ({
        value: opt.value === "" ? "unset" : opt.value,
        label: opt.label,
      }))}
    />
  );
}
