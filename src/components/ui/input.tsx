import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, hasError = false, ...props }, ref) => {
    return (
      <input
        type={type}
        ref={ref}
        aria-invalid={hasError || props["aria-invalid"]}
        className={cn(
          "flex min-h-11 w-full rounded-md border border-border bg-surface px-3.5 py-2.5 text-base text-text-primary transition-colors duration-[160ms] placeholder:text-text-muted hover:border-border-strong focus-visible:border-primary focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring/30 read-only:bg-surface-subtle read-only:text-text-secondary disabled:cursor-not-allowed disabled:opacity-55",
          hasError &&
            "border-danger focus-visible:border-danger focus-visible:outline-danger/25",
          className,
        )}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

export { Input };
