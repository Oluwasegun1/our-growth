"use client";

import * as React from "react";
import { AlertTriangle } from "lucide-react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { AppButton } from "@/components/ui/app-button";
import { cn } from "@/lib/utils";

export type ConfirmationDialogTone = "default" | "warning" | "destructive";

export interface ConfirmationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger?: React.ReactNode;
  title: string;
  description: string;
  /** Optional callout explaining downstream impact (e.g. partner visibility or permanent deletion). */
  consequenceNote?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Semantic tone; `"destructive"` uses `--danger`, `"warning"` highlights caution without red. */
  tone?: ConfirmationDialogTone;
  /** Convenience shorthand equivalent to `tone="destructive"`. */
  destructive?: boolean;
  /** External loading state while confirmation completes. */
  loading?: boolean;
  /** Disables the confirm action (e.g. until a required acknowledgement is checked). */
  confirmDisabled?: boolean;
  /** Supports synchronous or async confirmation callbacks. */
  onConfirm: () => void | Promise<void>;
}

export function ConfirmationDialog({
  open,
  onOpenChange,
  trigger,
  title,
  description,
  consequenceNote,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone,
  destructive = false,
  loading = false,
  confirmDisabled = false,
  onConfirm,
}: ConfirmationDialogProps) {
  const [internalPending, setInternalPending] = React.useState(false);
  const isBusy = loading || internalPending;
  const resolvedTone: ConfirmationDialogTone =
    tone ?? (destructive ? "destructive" : "default");

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen && isBusy) return;
    onOpenChange(nextOpen);
  }

  async function handleConfirm() {
    if (isBusy || confirmDisabled) return;
    try {
      const result = onConfirm();
      if (result && typeof (result as Promise<void>).then === "function") {
        setInternalPending(true);
        await result;
      }
    } finally {
      setInternalPending(false);
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      {trigger ? <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger> : null}
      <AlertDialogContent
        aria-busy={isBusy || undefined}
        onEscapeKeyDown={(event) => {
          if (isBusy) event.preventDefault();
        }}
      >
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>

        {consequenceNote ? (
          <div
            className={cn(
              "flex items-start gap-2.5 rounded-md border px-3.5 py-2.5 text-xs leading-relaxed",
              resolvedTone === "destructive"
                ? "border-danger/30 bg-danger-subtle text-text-primary"
                : "border-warning/30 bg-warning-subtle text-text-primary",
            )}
          >
            <AlertTriangle
              aria-hidden="true"
              className={cn(
                "mt-0.5 size-4 shrink-0",
                resolvedTone === "destructive" ? "text-danger" : "text-warning",
              )}
            />
            <span>{consequenceNote}</span>
          </div>
        ) : null}

        <AlertDialogFooter className="mt-2">
          <AppButton
            type="button"
            variant="outline"
            fullWidthOnMobile
            disabled={isBusy}
            onClick={() => handleOpenChange(false)}
          >
            {cancelLabel}
          </AppButton>
          <AppButton
            type="button"
            variant={
              resolvedTone === "destructive"
                ? "destructive"
                : resolvedTone === "warning"
                  ? "accent"
                  : "default"
            }
            fullWidthOnMobile
            loading={isBusy}
            disabled={confirmDisabled}
            onClick={handleConfirm}
          >
            {confirmLabel}
          </AppButton>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
