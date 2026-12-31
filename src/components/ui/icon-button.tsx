"use client";

import * as React from "react";
import { Button, type ButtonProps } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export type IconButtonSize = "sm" | "md" | "lg";

export interface IconButtonProps extends Omit<ButtonProps, "size"> {
  /** Required accessible label describing the icon action for screen readers and optional tooltip. */
  label: string;
  /** Visual size; all sizes maintain at least a 44×44px touch target on mobile viewports. */
  size?: IconButtonSize;
  /** Toggles pressed state (`aria-pressed`) for stateful icon controls (e.g. bookmark, filter, reveal). */
  active?: boolean;
  /** Displays a subtle indigo dot indicator (e.g. unread gentle notification or active filter). */
  hasIndicator?: boolean;
  /** Show a hover/focus tooltip repeating the accessible `label`. */
  showTooltip?: boolean;
}

const SIZE_CLASSES: Record<IconButtonSize, string> = {
  sm: "size-11 sm:size-9",
  md: "size-11",
  lg: "size-12",
};

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      label,
      size = "md",
      active,
      hasIndicator = false,
      showTooltip = false,
      variant = "ghost",
      type = "button",
      loading = false,
      disabled,
      className,
      children,
      ...props
    },
    ref,
  ) => {
    const isDisabled = Boolean(disabled || loading);

    const button = (
      <Button
        ref={ref}
        type={type}
        variant={active && variant === "ghost" ? "secondary" : variant}
        size="icon"
        aria-label={label}
        aria-pressed={active}
        loading={loading}
        disabled={isDisabled}
        className={cn(
          "relative shrink-0 rounded-md",
          SIZE_CLASSES[size],
          active && "bg-primary-subtle text-primary hover:bg-primary-subtle/85",
          className,
        )}
        {...props}
      >
        {loading ? null : children}
        {hasIndicator && !loading ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-2 top-2 size-2 rounded-full bg-primary ring-2 ring-surface"
          />
        ) : null}
      </Button>
    );

    if (!showTooltip || isDisabled) {
      return button;
    }

    return (
      <Tooltip>
        <TooltipTrigger asChild>{button}</TooltipTrigger>
        <TooltipContent>{label}</TooltipContent>
      </Tooltip>
    );
  },
);
IconButton.displayName = "IconButton";
