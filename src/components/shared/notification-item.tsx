"use client";

import * as React from "react";
import Link from "next/link";
import {
  Bell,
  CalendarDays,
  Check,
  Compass,
  FileText,
  PenLine,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { AppButton } from "@/components/ui/app-button";
import { IconButton } from "@/components/ui/icon-button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type {
  NotificationCategory,
  NotificationPreview,
} from "@/types/domain";

const CATEGORY_META: Record<
  NotificationCategory,
  { icon: LucideIcon; label: string; iconWrapClass: string }
> = {
  reflection: {
    icon: PenLine,
    label: "Reflection",
    iconWrapClass: "bg-primary-subtle text-primary",
  },
  goal: {
    icon: Compass,
    label: "Goal",
    iconWrapClass: "bg-accent-subtle text-accent",
  },
  review: {
    icon: FileText,
    label: "Review",
    iconWrapClass: "bg-primary-subtle text-primary",
  },
  schedule: {
    icon: CalendarDays,
    label: "Schedule",
    iconWrapClass: "bg-surface-subtle text-text-secondary",
  },
  partner: {
    icon: Users,
    label: "Shared notebook",
    iconWrapClass: "bg-success-subtle text-success",
  },
  system: {
    icon: Bell,
    label: "Update",
    iconWrapClass: "bg-surface-subtle text-text-secondary",
  },
};

export interface NotificationItemProps {
  notification: NotificationPreview;
  /** Invoked when the primary notification body is activated (when `href` is not used). */
  onSelect?: (id: string) => void;
  /** Invoked when the inline CTA (`notification.actionLabel`) is clicked. */
  onAction?: (id: string) => void;
  /** Invoked when the user marks an unread notification as read. */
  onMarkRead?: (id: string) => void;
  /** Invoked when the user dismisses the notification. */
  onDismiss?: (id: string) => void;
  loading?: boolean;
  disabled?: boolean;
  className?: string;
}

export function NotificationItem({
  notification,
  onSelect,
  onAction,
  onMarkRead,
  onDismiss,
  loading = false,
  disabled = false,
  className,
}: NotificationItemProps) {
  if (loading && !notification.title) {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label="Loading notification"
        className={cn(
          "flex items-start gap-3.5 rounded-lg border border-border bg-surface p-4",
          className,
        )}
      >
        <Skeleton className="size-9 shrink-0 rounded-full" />
        <div className="min-w-0 flex-1 space-y-2">
          <Skeleton className="h-4 w-3/5" />
          <Skeleton className="h-3.5 w-4/5" />
          <Skeleton className="h-3 w-24" />
        </div>
      </div>
    );
  }

  const meta = CATEGORY_META[notification.category] ?? CATEGORY_META.system;
  const CategoryIcon = meta.icon;
  const isBlocked = disabled || loading;
  const isInteractiveBody = Boolean(notification.href || onSelect);

  const leadingVisual = notification.actor ? (
    <Avatar
      name={notification.actor.name}
      initials={notification.actor.initials}
      src={notification.actor.avatarSrc}
      tone={notification.actor.tone ?? "primary"}
      size="md"
      disabled={disabled}
    />
  ) : (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-full",
        meta.iconWrapClass,
      )}
    >
      <CategoryIcon className="size-4" />
    </span>
  );

  const textBody = (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {notification.unread ? (
          <>
            <span
              aria-hidden="true"
              className="size-2 shrink-0 rounded-full bg-primary"
            />
            <span className="sr-only">Unread notification:</span>
          </>
        ) : null}
        <span className="text-sm font-medium leading-snug text-text-primary">
          {notification.title}
        </span>
      </div>
      <p className="mt-1 text-xs leading-relaxed text-text-secondary">
        {notification.description}
      </p>
      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-text-muted">
        <span>{meta.label}</span>
        <span aria-hidden="true">·</span>
        <span>{notification.timestampLabel}</span>
      </div>
    </>
  );

  return (
    <article
      aria-busy={loading || undefined}
      data-disabled={disabled || undefined}
      className={cn(
        "flex items-start gap-3.5 rounded-lg border p-3.5 transition-colors duration-[160ms] sm:p-4",
        notification.unread
          ? "border-primary/25 bg-primary-subtle/35"
          : "border-border bg-surface",
        isInteractiveBody &&
          !isBlocked &&
          "hover:border-border-strong",
        disabled && "opacity-55",
        className,
      )}
    >
      {leadingVisual}

      <div className="min-w-0 flex-1">
        {notification.href && !isBlocked ? (
          <Link
            href={notification.href}
            className="block rounded-sm text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {textBody}
          </Link>
        ) : onSelect ? (
          <button
            type="button"
            disabled={isBlocked}
            onClick={() => onSelect(notification.id)}
            className="block w-full rounded-sm text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed cursor-pointer"
          >
            {textBody}
          </button>
        ) : (
          <div>{textBody}</div>
        )}

        {notification.actionLabel && onAction ? (
          <div className="mt-3">
            <AppButton
              variant="outline"
              size="sm"
              loading={loading}
              disabled={disabled}
              onClick={() => onAction(notification.id)}
            >
              {notification.actionLabel}
            </AppButton>
          </div>
        ) : null}
      </div>

      {(notification.unread && onMarkRead) || onDismiss ? (
        <div className="-mr-1 -mt-1 flex shrink-0 items-center gap-0.5">
          {notification.unread && onMarkRead ? (
            <IconButton
              size="sm"
              label={`Mark "${notification.title}" as read`}
              showTooltip
              loading={loading}
              disabled={disabled}
              onClick={() => onMarkRead(notification.id)}
            >
              <Check className="size-4" />
            </IconButton>
          ) : null}
          {onDismiss ? (
            <IconButton
              size="sm"
              label={`Dismiss "${notification.title}"`}
              showTooltip
              disabled={isBlocked}
              onClick={() => onDismiss(notification.id)}
            >
              <X className="size-4" />
            </IconButton>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}
