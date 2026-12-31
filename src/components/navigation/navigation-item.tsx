"use client";

import * as React from "react";
import Link from "next/link";
import { Loader2, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type NavigationItemVariant = "rail" | "bottom" | "pill" | "list";

export interface NavigationItemProps {
  /** Destination route. When omitted, renders an accessible `<button type="button">`. */
  href?: string;
  /** Click handler (supported for both link and button modes). */
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  /** Visible navigation label. */
  label: string;
  /** Optional supporting caption (rendered in `"list"` variant). */
  description?: string;
  /** Optional Lucide icon component or custom React icon node. */
  icon?: LucideIcon | React.ReactNode;
  /** Marks the item as the active route (`aria-current="page"`). */
  active?: boolean;
  /** Layout variant for desktop rail, mobile bottom bar, settings pills, or drawer lists. */
  variant?: NavigationItemVariant;
  /** Optional calm count or short status pill (never uses alarming red badges). */
  badge?: string | number;
  /** Subtle unread indicator dot. */
  unreadDot?: boolean;
  /** Disables navigation and keyboard activation cleanly. */
  disabled?: boolean;
  /** Displays a subtle spinner during route/action transitions. */
  loading?: boolean;
  /** Explicit accessible label override when needed (e.g. including badge context). */
  ariaLabel?: string;
  className?: string;
}

function renderNavIcon(
  icon: NavigationItemProps["icon"],
  loading: boolean,
): React.ReactNode {
  if (loading) {
    return <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden="true" />;
  }
  if (!icon) {
    return null;
  }
  if (React.isValidElement(icon)) {
    return (
      <span className="inline-flex shrink-0 items-center" aria-hidden="true">
        {icon}
      </span>
    );
  }
  const IconComponent = icon as LucideIcon;
  return <IconComponent className="size-4 shrink-0" aria-hidden="true" />;
}

export function NavigationItem({
  href,
  onClick,
  label,
  description,
  icon,
  active = false,
  variant = "rail",
  badge,
  unreadDot = false,
  disabled = false,
  loading = false,
  ariaLabel,
  className,
}: NavigationItemProps) {
  const isBlocked = disabled || loading;
  const iconNode = renderNavIcon(icon, loading);

  const computedAriaLabel =
    ariaLabel ??
    (badge !== undefined
      ? `${label} (${badge})`
      : unreadDot
        ? `${label} (new update)`
        : undefined);

  const baseFocus =
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring transition-colors duration-[160ms]";

  const variantClasses: Record<NavigationItemVariant, string> = {
    rail: cn(
      "flex min-h-11 w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium",
      active
        ? "bg-primary-subtle text-primary"
        : "text-text-secondary hover:bg-surface-subtle hover:text-text-primary",
    ),
    bottom: cn(
      "flex min-h-14 w-full flex-col items-center justify-center gap-1 rounded-md px-1 py-1.5 text-[11px] font-medium",
      active ? "text-primary" : "text-text-secondary hover:text-text-primary",
    ),
    pill: cn(
      "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md border px-3.5 py-2 text-sm font-medium",
      active
        ? "border-primary/30 bg-primary-subtle text-primary"
        : "border-border bg-surface text-text-secondary hover:border-border-strong hover:bg-surface-subtle hover:text-text-primary",
    ),
    list: cn(
      "flex min-h-12 w-full items-start gap-3 rounded-lg border px-3.5 py-3 text-left",
      active
        ? "border-primary/30 bg-primary-subtle/60 text-text-primary"
        : "border-border bg-surface text-text-primary hover:border-border-strong hover:bg-surface-subtle",
    ),
  };

  const innerContent =
    variant === "bottom" ? (
      <>
        <span
          className={cn(
            "relative flex h-7 w-11 items-center justify-center rounded-full transition-colors duration-[160ms]",
            active && "bg-primary-subtle",
          )}
        >
          {iconNode}
          {unreadDot ? (
            <span
              aria-hidden="true"
              className="absolute right-2 top-1 size-1.5 rounded-full bg-primary"
            />
          ) : null}
        </span>
        <span className="max-w-full truncate">{label}</span>
      </>
    ) : variant === "list" ? (
      <>
        {iconNode ? (
          <span
            className={cn(
              "mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-md",
              active
                ? "bg-primary-subtle text-primary"
                : "bg-surface-subtle text-text-secondary",
            )}
          >
            {iconNode}
          </span>
        ) : null}
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="truncate text-sm font-medium">{label}</span>
            {unreadDot ? (
              <span
                aria-hidden="true"
                className="size-2 shrink-0 rounded-full bg-primary"
              />
            ) : null}
          </span>
          {description ? (
            <span className="mt-0.5 block text-xs leading-relaxed text-text-secondary">
              {description}
            </span>
          ) : null}
        </span>
        {badge !== undefined ? (
          <span className="shrink-0 rounded-full bg-surface-subtle px-2 py-0.5 text-xs font-medium tabular-nums text-text-secondary">
            {badge}
          </span>
        ) : null}
      </>
    ) : (
      <>
        {iconNode}
        <span className="min-w-0 flex-1 truncate text-left">{label}</span>
        {unreadDot ? (
          <span
            aria-hidden="true"
            className="size-2 shrink-0 rounded-full bg-primary"
          />
        ) : null}
        {badge !== undefined ? (
          <span
            className={cn(
              "shrink-0 rounded-full px-2 py-0.5 text-xs font-medium tabular-nums",
              active
                ? "bg-surface text-primary"
                : "bg-surface-subtle text-text-secondary",
            )}
          >
            {badge}
          </span>
        ) : null}
      </>
    );

  const sharedClasses = cn(
    baseFocus,
    variantClasses[variant],
    isBlocked
      ? "pointer-events-none cursor-not-allowed opacity-50"
      : "cursor-pointer",
    className,
  );

  if (href && !isBlocked) {
    return (
      <Link
        href={href}
        onClick={onClick}
        aria-current={active ? "page" : undefined}
        aria-label={computedAriaLabel}
        className={sharedClasses}
      >
        {innerContent}
      </Link>
    );
  }

  if (href && isBlocked) {
    return (
      <span
        role="link"
        aria-disabled="true"
        aria-busy={loading || undefined}
        aria-current={active ? "page" : undefined}
        aria-label={computedAriaLabel}
        className={sharedClasses}
      >
        {innerContent}
      </span>
    );
  }

  return (
    <button
      type="button"
      disabled={isBlocked}
      aria-busy={loading || undefined}
      aria-current={active ? "page" : undefined}
      aria-label={computedAriaLabel}
      onClick={onClick}
      className={sharedClasses}
    >
      {innerContent}
    </button>
  );
}
