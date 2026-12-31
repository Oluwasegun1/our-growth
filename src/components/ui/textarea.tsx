import * as React from "react";
import { cn } from "@/lib/utils";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, hasError = false, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        aria-invalid={hasError || props["aria-invalid"]}
        className={cn(
          "flex min-h-28 w-full rounded-md border border-border bg-surface px-3.5 py-3 text-base leading-relaxed text-text-primary transition-colors duration-[160ms] placeholder:text-text-muted hover:border-border-strong focus-visible:border-primary focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring/30 read-only:bg-surface-subtle read-only:text-text-secondary disabled:cursor-not-allowed disabled:opacity-55",
          hasError &&
            "border-danger focus-visible:border-danger focus-visible:outline-danger/25",
          className,
        )}
        {...props}
      />
    );
  },
);
Textarea.displayName = "Textarea";

export { Textarea };
