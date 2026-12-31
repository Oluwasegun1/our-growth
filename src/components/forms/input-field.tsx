"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { Input, type InputProps } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export interface InputFieldProps extends Omit<InputProps, "id"> {
  id?: string;
  /** Required accessible label text. Use `hideLabel` when the label should be visually hidden (`sr-only`). */
  label: string;
  /** Visually hides the `<Label>` while keeping it bound for screen readers. */
  hideLabel?: boolean;
  /** Calm supporting guidance displayed beneath the input and linked via `aria-describedby`. */
  helpText?: string;
  /** Validation error message announced via `role="alert"` and linked via `aria-describedby`. */
  error?: string;
  /** Displays an `"Optional"` caption next to the label. */
  optional?: boolean;
  /** Decorative leading icon rendered inside the input track. */
  startIcon?: React.ReactNode;
  /** Trailing action or unit label rendered inside the input track. */
  endAdornment?: React.ReactNode;
  /** Displays a calm trailing spinner and marks `aria-busy` (e.g. async invite/slug validation). */
  loading?: boolean;
  /** Shows a live character counter when `maxLength` is set (or total length otherwise). */
  showCount?: boolean;
  containerClassName?: string;
}

export const InputField = React.forwardRef<HTMLInputElement, InputFieldProps>(
  (
    {
      id,
      label,
      hideLabel = false,
      helpText,
      error,
      optional = false,
      startIcon,
      endAdornment,
      loading = false,
      showCount = false,
      hasError = false,
      disabled,
      value,
      defaultValue,
      maxLength,
      onChange,
      className,
      containerClassName,
      "aria-describedby": externalDescribedBy,
      ...props
    },
    ref,
  ) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;
    const helpId = `${inputId}-help`;
    const errorId = `${inputId}-error`;
    const isError = Boolean(error) || hasError;

    const [uncontrolledLength, setUncontrolledLength] = React.useState(() =>
      typeof defaultValue === "string" ? defaultValue.length : 0,
    );

    const currentLength =
      typeof value === "string"
        ? value.length
        : typeof value === "number"
          ? String(value).length
          : uncontrolledLength;

    const describedByParts = [
      externalDescribedBy,
      error ? errorId : helpText ? helpId : undefined,
    ].filter(Boolean);

    function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
      if (value === undefined) {
        setUncontrolledLength(event.target.value.length);
      }
      onChange?.(event);
    }

    return (
      <div className={cn("space-y-1.5", containerClassName)}>
        <div
          className={cn(
            "flex items-baseline justify-between gap-2",
            hideLabel && "sr-only",
          )}
        >
          <Label htmlFor={inputId}>{label}</Label>
          <div className="flex items-center gap-2">
            {optional ? (
              <span className="type-caption text-text-muted">Optional</span>
            ) : null}
            {showCount ? (
              <span
                aria-live="polite"
                className="type-caption tabular-nums text-text-muted"
              >
                {maxLength ? `${currentLength}/${maxLength}` : currentLength}
              </span>
            ) : null}
          </div>
        </div>

        <div className="relative flex items-center">
          {startIcon ? (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 inline-flex items-center text-text-muted [&_svg]:size-4"
            >
              {startIcon}
            </span>
          ) : null}

          <Input
            ref={ref}
            id={inputId}
            value={value}
            defaultValue={defaultValue}
            maxLength={maxLength}
            disabled={disabled}
            hasError={isError}
            aria-busy={loading || undefined}
            aria-describedby={
              describedByParts.length > 0
                ? describedByParts.join(" ")
                : undefined
            }
            onChange={handleChange}
            className={cn(
              startIcon && "pl-10",
              (loading || endAdornment) && "pr-10",
              className,
            )}
            {...props}
          />

          {loading ? (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-3.5 inline-flex items-center text-text-muted"
            >
              <Loader2 className="size-4 animate-spin" />
            </span>
          ) : endAdornment ? (
            <span className="absolute right-2.5 inline-flex items-center text-text-secondary">
              {endAdornment}
            </span>
          ) : null}
        </div>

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
  },
);
InputField.displayName = "InputField";
