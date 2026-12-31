import * as React from "react";
import { Slot } from "radix-ui";
import { Loader2 } from "lucide-react";
import { type VariantProps } from "class-variance-authority";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface AppButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  /** Render as a child element (e.g. Next.js `Link`) while preserving accessible disabled/loading semantics. */
  asChild?: boolean;
  /** Displays an inline spinner, marks `aria-busy`, and prevents duplicate clicks. */
  loading?: boolean;
  /** Optional label shown while `loading` is true (e.g. `"Saving…"`). */
  loadingText?: string;
  /** Optional leading icon; automatically hidden from screen readers and replaced by the spinner while loading. */
  leftIcon?: React.ReactNode;
  /** Optional trailing icon; automatically hidden from screen readers. */
  rightIcon?: React.ReactNode;
  /** Stretch to fill container width on all viewports. */
  fullWidth?: boolean;
  /** Stretch to fill container width on mobile (`< sm`), auto-width on tablet/desktop. */
  fullWidthOnMobile?: boolean;
}

export const AppButton = React.forwardRef<HTMLButtonElement, AppButtonProps>(
  (
    {
      className,
      variant = "default",
      size = "md",
      type = "button",
      asChild = false,
      loading = false,
      loadingText,
      leftIcon,
      rightIcon,
      fullWidth = false,
      fullWidthOnMobile = false,
      disabled,
      onClick,
      children,
      ...props
    },
    ref,
  ) => {
    const isDisabled = Boolean(disabled || loading);

    const resolvedClasses = cn(
      buttonVariants({ variant, size }),
      fullWidth && "w-full",
      !fullWidth && fullWidthOnMobile && "w-full sm:w-auto",
      asChild && isDisabled && "pointer-events-none opacity-50",
      className,
    );

    if (asChild) {
      return (
        <Slot.Root
          ref={ref}
          aria-disabled={isDisabled || undefined}
          aria-busy={loading || undefined}
          tabIndex={isDisabled ? -1 : props.tabIndex}
          onClick={
            isDisabled
              ? (event: React.MouseEvent<HTMLButtonElement>) => {
                  event.preventDefault();
                  event.stopPropagation();
                }
              : onClick
          }
          className={resolvedClasses}
          {...props}
        >
          {children}
        </Slot.Root>
      );
    }

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        onClick={onClick}
        className={resolvedClasses}
        {...props}
      >
        {loading ? (
          <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden="true" />
        ) : leftIcon ? (
          <span className="inline-flex shrink-0 items-center" aria-hidden="true">
            {leftIcon}
          </span>
        ) : null}

        <span>{loading && loadingText ? loadingText : children}</span>

        {!loading && rightIcon ? (
          <span className="inline-flex shrink-0 items-center" aria-hidden="true">
            {rightIcon}
          </span>
        ) : null}
      </button>
    );
  },
);
AppButton.displayName = "AppButton";
