"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export interface SelectFieldOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectFieldOptionGroup {
  label: string;
  options: readonly SelectFieldOption[];
}

export interface SelectFieldProps {
  id?: string;
  name?: string;
  /** Required accessible label text. */
  label: string;
  /** Visually hides the `<Label>` while preserving screen-reader labeling. */
  hideLabel?: boolean;
  placeholder?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Flat list of selectable options. */
  options?: readonly SelectFieldOption[];
  /** Grouped options rendered with accessible `<SelectGroup>` + `<SelectLabel>`. */
  groups?: readonly SelectFieldOptionGroup[];
  /** Optional custom `<SelectItem>` children when custom option rendering is needed. */
  children?: React.ReactNode;
  helpText?: string;
  error?: string;
  optional?: boolean;
  disabled?: boolean;
  /** Shows a calm loading indicator, marks `aria-busy`, and prevents opening until options arrive. */
  loading?: boolean;
  loadingPlaceholder?: string;
  required?: boolean;
  className?: string;
  containerClassName?: string;
}

export function SelectField({
  id,
  name,
  label,
  hideLabel = false,
  placeholder = "Choose an option",
  value,
  defaultValue,
  onValueChange,
  options,
  groups,
  children,
  helpText,
  error,
  optional = false,
  disabled = false,
  loading = false,
  loadingPlaceholder = "Loading options…",
  required,
  className,
  containerClassName,
}: SelectFieldProps) {
  const generatedId = React.useId();
  const triggerId = id ?? generatedId;
  const helpId = `${triggerId}-help`;
  const errorId = `${triggerId}-error`;
  const isError = Boolean(error);
  const isDisabled = disabled || loading;

  const describedBy = error ? errorId : helpText ? helpId : undefined;

  return (
    <div className={cn("space-y-1.5", containerClassName)}>
      <div
        className={cn(
          "flex items-baseline justify-between gap-2",
          hideLabel && "sr-only",
        )}
      >
        <Label htmlFor={triggerId}>{label}</Label>
        {optional ? (
          <span className="type-caption text-text-muted">Optional</span>
        ) : null}
      </div>

      <Select
        name={name}
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        disabled={isDisabled}
        required={required}
      >
        <SelectTrigger
          id={triggerId}
          hasError={isError}
          aria-busy={loading || undefined}
          aria-describedby={describedBy}
          className={className}
        >
          {loading ? (
            <span className="inline-flex items-center gap-2 text-text-muted">
              <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden="true" />
              <span>{loadingPlaceholder}</span>
            </span>
          ) : (
            <SelectValue placeholder={placeholder} />
          )}
        </SelectTrigger>

        <SelectContent>
          {options
            ? options.map((opt) => (
                <SelectItem
                  key={opt.value}
                  value={opt.value}
                  disabled={opt.disabled}
                >
                  {opt.label}
                </SelectItem>
              ))
            : null}

          {groups
            ? groups.map((group) => (
                <SelectGroup key={group.label}>
                  <SelectLabel>{group.label}</SelectLabel>
                  {group.options.map((opt) => (
                    <SelectItem
                      key={opt.value}
                      value={opt.value}
                      disabled={opt.disabled}
                    >
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              ))
            : null}

          {children}
        </SelectContent>
      </Select>

      {error ? (
        <p id={errorId} role="alert" className="type-caption text-danger">
          {error}
        </p>
      ) : helpText ? (
        <p id={helpId} className="type-caption text-text-secondary">
          {helpText}
        </p>
      ) : null}
    </div>
  );
}
