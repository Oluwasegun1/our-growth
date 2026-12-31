"use client";

import * as React from "react";
import { RefreshCw, WifiOff } from "lucide-react";
import { AppButton } from "@/components/ui/app-button";
import { cn } from "@/lib/utils";

function subscribeOnlineStatus(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

function getOnlineSnapshot(): boolean {
  return navigator.onLine;
}

function getServerSnapshot(): boolean {
  return true;
}

export type OfflineStateVariant = "banner" | "card";

export interface OfflineStateProps {
  /** Presentation mode: `"banner"` for inline/shell notice, `"card"` for uncached screen fallback. */
  variant?: OfflineStateVariant;
  /** Controlled offline override (when omitted, listens to browser `navigator.onLine`). */
  isOffline?: boolean;
  /** Forces visibility in design-system previews even while online. */
  forceVisible?: boolean;
  title?: string;
  description?: string;
  /** Optional calm timestamp (e.g. `"Last synced 12 minutes ago"`). */
  lastSyncedLabel?: string;
  /** Optional manual connection check / retry callback. */
  onRetry?: () => void;
  retryLabel?: string;
  retrying?: boolean;
  disabled?: boolean;
  className?: string;
}

export function OfflineState({
  variant = "banner",
  isOffline,
  forceVisible = false,
  title = "You're currently offline",
  description = "You can keep reading cached notebook entries — any updates will sync quietly when your connection returns.",
  lastSyncedLabel,
  onRetry,
  retryLabel = "Check connection",
  retrying = false,
  disabled = false,
  className,
}: OfflineStateProps) {
  const browserOnline = React.useSyncExternalStore(
    subscribeOnlineStatus,
    getOnlineSnapshot,
    getServerSnapshot,
  );

  const shouldRender =
    forceVisible || (isOffline !== undefined ? isOffline : !browserOnline);

  if (!shouldRender) {
    return null;
  }

  if (variant === "card") {
    return (
      <section
        role="status"
        aria-live="polite"
        className={cn(
          "flex flex-col items-center justify-center rounded-lg border border-warning/30 bg-warning-subtle px-6 py-9 text-center",
          className,
        )}
      >
        <div
          aria-hidden="true"
          className="mb-3 flex size-11 items-center justify-center rounded-full bg-surface text-warning"
        >
          <WifiOff className="size-5" />
        </div>
        <h3 className="font-serif text-lg font-medium text-text-primary">
          {title}
        </h3>
        <p className="mt-1.5 max-w-md text-sm leading-relaxed text-text-secondary">
          {description}
        </p>
        {lastSyncedLabel ? (
          <p className="mt-2 type-caption text-text-muted">{lastSyncedLabel}</p>
        ) : null}
        {onRetry ? (
          <div className="mt-5">
            <AppButton
              variant="outline"
              onClick={onRetry}
              loading={retrying}
              loadingText="Checking…"
              disabled={disabled}
              leftIcon={<RefreshCw className="size-3.5" />}
            >
              {retryLabel}
            </AppButton>
          </div>
        ) : null}
      </section>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col gap-2.5 rounded-lg border border-warning/30 bg-warning-subtle px-4 py-3 text-sm text-text-primary sm:flex-row sm:items-center sm:justify-between",
        className,
      )}
    >
      <div className="flex items-start gap-2.5">
        <WifiOff
          className="mt-0.5 size-4 shrink-0 text-warning"
          aria-hidden="true"
        />
        <div className="space-y-0.5">
          <p className="font-medium text-text-primary">{title}</p>
          <p className="text-xs leading-relaxed text-text-secondary">
            {description}
            {lastSyncedLabel ? ` · ${lastSyncedLabel}` : ""}
          </p>
        </div>
      </div>

      {onRetry ? (
        <AppButton
          variant="outline"
          size="sm"
          onClick={onRetry}
          loading={retrying}
          loadingText="Checking…"
          disabled={disabled}
          leftIcon={<RefreshCw className="size-3.5" />}
          className="shrink-0 self-start sm:self-center"
        >
          {retryLabel}
        </AppButton>
      ) : null}
    </div>
  );
}
