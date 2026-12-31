import * as React from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export interface FormFieldProps {
  id: string;
  label: string;
  helpText?: string;
  error?: string;
  optional?: boolean;
  children: React.ReactNode;
  className?: string;
}

export function FormField({
  id,
  label,
  helpText,
  error,
  optional = false,
  children,
  className,
}: FormFieldProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-baseline justify-between gap-2">
        <Label htmlFor={id}>{label}</Label>
        {optional ? (
          <span className="type-caption text-text-muted">Optional</span>
        ) : null}
      </div>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="type-caption text-danger">
          {error}
        </p>
      ) : helpText ? (
        <p id={`${id}-help`} className="type-caption text-text-secondary">
          {helpText}
        </p>
      ) : null}
    </div>
  );
}
