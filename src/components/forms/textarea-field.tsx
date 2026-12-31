"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { Textarea, type TextareaProps } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export interface TextAreaFieldProps extends Omit<TextareaProps, "id"> {
  id?: string;
  /** Accessible field label. */
  label: string;
  /** Visually hides the `<Label>` while preserving screen-reader association. */
  hideLabel?: boolean;
  /** Supporting guidance linked via `aria-describedby`. */
  helpText?: string;
  /** Validation error announced via `role="alert"` and linked via `aria-describedby`. */
  error?: string;
  /** Displays `"Optional"` beside the label. */
  optional?: boolean;
  /** Applies Newsreader editorial serif styling for reflections, prayers, and book notes. */
  editorial?: boolean;
  /** Automatically expands textarea height to fit multi-line writing without inner scrollbars. */
  autoResize?: boolean;
  /** Displays a live character counter (`current` or `current/maxLength`). */
  showCount?: boolean;
  /** Displays a subtle saving/loading indicator and marks `aria-busy`. */
  loading?: boolean;
  containerClassName?: string;
}

export const TextAreaField = React.forwardRef<
  HTMLTextAreaElement,
  TextAreaFieldProps
>(
  (
    {
      id,
      label,
      hideLabel = false,
      helpText,
      error,
      optional = false,
      editorial = false,
      autoResize = false,
      showCount = false,
      loading = false,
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
    forwardedRef,
  ) => {
    const generatedId = React.useId();
    const textareaId = id ?? generatedId;
    const helpId = `${textareaId}-help`;
    const errorId = `${textareaId}-error`;
    const isError = Boolean(error) || hasError;

    const internalRef = React.useRef<HTMLTextAreaElement | null>(null);

    const setRefs = React.useCallback(
      (node: HTMLTextAreaElement | null) => {
        internalRef.current = node;
        if (typeof forwardedRef === "function") {
          forwardedRef(node);
        } else if (forwardedRef) {
          forwardedRef.current = node;
        }
      },
      [forwardedRef],
    );

    const [uncontrolledLength, setUncontrolledLength] = React.useState(() =>
      typeof defaultValue === "string" ? defaultValue.length : 0,
    );

    const currentLength =
      typeof value === "string" ? value.length : uncontrolledLength;

    const syncHeight = React.useCallback(() => {
      if (!autoResize || !internalRef.current) return;
      const el = internalRef.current;
      el.style.height = "auto";
      el.style.height = `${el.scrollHeight}px`;
    }, [autoResize]);

    React.useEffect(() => {
      syncHeight();
    }, [syncHeight, value]);

    const describedByParts = [
      externalDescribedBy,
      error ? errorId : helpText ? helpId : undefined,
    ].filter(Boolean);

    function handleChange(event: React.ChangeEvent<HTMLTextAreaElement>) {
      if (value === undefined) {
        setUncontrolledLength(event.target.value.length);
      }
      if (autoResize) {
        syncHeight();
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
          <Label htmlFor={textareaId}>{label}</Label>
          <div className="flex items-center gap-2">
            {loading ? (
              <span className="inline-flex items-center gap-1 type-caption text-text-muted">
                <Loader2 className="size-3 animate-spin" aria-hidden="true" />
                <span>Saving…</span>
              </span>
            ) : null}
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

        <Textarea
          ref={setRefs}
          id={textareaId}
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
            editorial && "font-serif text-[17px] leading-[1.65]",
            autoResize && "resize-none overflow-hidden",
            className,
          )}
          {...props}
        />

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
TextAreaField.displayName = "TextAreaField";
