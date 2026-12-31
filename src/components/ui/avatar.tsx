"use client";

import * as React from "react";
import { Avatar as AvatarPrimitive } from "radix-ui";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";
export type AvatarTone = "primary" | "accent" | "neutral";

const AVATAR_SIZE_CLASSES: Record<AvatarSize, { root: string; text: string }> = {
  xs: { root: "size-6", text: "text-[10px]" },
  sm: { root: "size-8", text: "text-xs" },
  md: { root: "size-9", text: "text-xs" },
  lg: { root: "size-11", text: "text-sm" },
  xl: { root: "size-14", text: "text-base" },
};

const AVATAR_TONE_CLASSES: Record<AvatarTone, string> = {
  primary: "bg-primary-subtle text-primary",
  accent: "bg-accent-subtle text-accent",
  neutral: "bg-surface-subtle text-text-secondary",
};

export function getInitials(name: string): string {
  const cleaned = name.trim();
  if (!cleaned) return "?";
  const parts = cleaned
    .split(/[\s&]+/)
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

export interface AvatarProps
  extends React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Root> {
  /** Person or workspace name; used for accessible labels and automatic initials derivation. */
  name?: string;
  /** Optional image URL. Falls back gracefully to initials when omitted or slow to load. */
  src?: string | null;
  /** Explicit 1–2 character initials override. */
  initials?: string;
  /** Standardized avatar dimensions. */
  size?: AvatarSize;
  /** Semantic color tone for the fallback surface (useful for distinguishing Partner A and Partner B). */
  tone?: AvatarTone;
  /** Renders a circular skeleton placeholder while profile metadata loads. */
  loading?: boolean;
  /** Mutes the avatar when rendered inside a disabled control or inactive row. */
  disabled?: boolean;
}

const Avatar = React.forwardRef<
  React.ComponentRef<typeof AvatarPrimitive.Root>,
  AvatarProps
>(
  (
    {
      name,
      src,
      initials,
      size = "md",
      tone = "primary",
      loading = false,
      disabled = false,
      className,
      children,
      ...props
    },
    ref,
  ) => {
    const sizeClasses = AVATAR_SIZE_CLASSES[size];

    if (loading) {
      return (
        <Skeleton
          role="status"
          aria-busy="true"
          aria-label={name ? `Loading ${name} avatar` : "Loading avatar"}
          className={cn(
            "shrink-0 rounded-full",
            sizeClasses.root,
            className,
          )}
        />
      );
    }

    const hasCustomChildren = React.Children.count(children) > 0;
    const derivedInitials =
      initials?.trim().slice(0, 3).toUpperCase() ??
      (name ? getInitials(name) : undefined);
    const accessibleLabel = props["aria-label"] ?? name;

    return (
      <AvatarPrimitive.Root
        ref={ref}
        role={!hasCustomChildren && accessibleLabel ? "img" : props.role}
        aria-label={accessibleLabel}
        aria-disabled={disabled || undefined}
        className={cn(
          "relative inline-flex shrink-0 overflow-hidden rounded-full border border-border bg-surface-subtle select-none",
          sizeClasses.root,
          disabled && "opacity-50",
          className,
        )}
        {...props}
      >
        {hasCustomChildren ? (
          children
        ) : (
          <>
            {src ? (
              <AvatarImage src={src} alt={name ?? ""} />
            ) : null}
            <AvatarFallback
              className={cn(sizeClasses.text, AVATAR_TONE_CLASSES[tone])}
            >
              {derivedInitials ?? "?"}
            </AvatarFallback>
          </>
        )}
      </AvatarPrimitive.Root>
    );
  },
);
Avatar.displayName = AvatarPrimitive.Root.displayName;

const AvatarImage = React.forwardRef<
  React.ComponentRef<typeof AvatarPrimitive.Image>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Image>
>(({ className, alt = "", ...props }, ref) => (
  <AvatarPrimitive.Image
    ref={ref}
    alt={alt}
    className={cn("aspect-square size-full object-cover", className)}
    {...props}
  />
));
AvatarImage.displayName = AvatarPrimitive.Image.displayName;

const AvatarFallback = React.forwardRef<
  React.ComponentRef<typeof AvatarPrimitive.Fallback>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Fallback>
>(({ className, ...props }, ref) => (
  <AvatarPrimitive.Fallback
    ref={ref}
    className={cn(
      "flex size-full items-center justify-center rounded-full bg-primary-subtle text-xs font-medium text-primary",
      className,
    )}
    {...props}
  />
));
AvatarFallback.displayName = AvatarPrimitive.Fallback.displayName;

export { Avatar, AvatarImage, AvatarFallback };
