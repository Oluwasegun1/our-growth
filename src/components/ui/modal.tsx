"use client";

import * as React from "react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { Loader2, X } from "lucide-react";
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export type ModalSize = "sm" | "md" | "lg" | "xl";

const MODAL_SIZE_CLASSES: Record<ModalSize, string> = {
  sm: "max-w-sm",
  md: "max-w-lg",
  lg: "max-w-xl",
  xl: "max-w-2xl",
};

export interface ModalProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Optional trigger element wrapped with `asChild`. */
  trigger?: React.ReactNode;
  /** Required accessible modal heading. */
  title: string;
  /** Visible supporting description; if omitted, an accessible `sr-only` description is rendered. */
  description?: string;
  /** Screen-reader description used when `description` is omitted visually. */
  srOnlyDescription?: string;
  size?: ModalSize;
  /** Action bar rendered at the bottom of the modal. */
  footer?: React.ReactNode;
  /** Prevents dismissal via Escape, backdrop click, or close button (automatically true while `loading` is true). */
  preventClose?: boolean;
  /** Marks the modal as busy during an async action and locks accidental dismissal. */
  loading?: boolean;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}

export function Modal({
  open,
  defaultOpen,
  onOpenChange,
  trigger,
  title,
  description,
  srOnlyDescription,
  size = "md",
  footer,
  preventClose = false,
  loading = false,
  children,
  className,
  bodyClassName,
}: ModalProps) {
  const closeLocked = preventClose || loading;

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen && closeLocked) return;
    onOpenChange?.(nextOpen);
  }

  return (
    <Dialog
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={handleOpenChange}
    >
      {trigger ? <DialogTrigger asChild>{trigger}</DialogTrigger> : null}
      <DialogPortal>
        <DialogOverlay />
        <DialogPrimitive.Content
          aria-busy={loading || undefined}
          onEscapeKeyDown={(event) => {
            if (closeLocked) event.preventDefault();
          }}
          onPointerDownOutside={(event) => {
            if (closeLocked) event.preventDefault();
          }}
          onInteractOutside={(event) => {
            if (closeLocked) event.preventDefault();
          }}
          className={cn(
            "fixed left-1/2 top-1/2 z-50 flex max-h-[88dvh] w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col rounded-panel border border-border bg-surface-elevated text-text-primary shadow-dialog duration-[200ms] data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
            MODAL_SIZE_CLASSES[size],
            className,
          )}
        >
          <DialogHeader className="shrink-0 border-b border-border px-6 pb-4 pt-5 pr-14">
            <div className="flex items-center gap-2">
              <DialogTitle>{title}</DialogTitle>
              {loading ? (
                <Loader2
                  className="size-4 shrink-0 animate-spin text-text-muted"
                  aria-hidden="true"
                />
              ) : null}
            </div>
            {description ? (
              <DialogDescription>{description}</DialogDescription>
            ) : (
              <DialogDescription className="sr-only">
                {srOnlyDescription ?? title}
              </DialogDescription>
            )}
          </DialogHeader>

          <div
            className={cn(
              "min-h-0 flex-1 overflow-y-auto px-6 py-5",
              bodyClassName,
            )}
          >
            {children}
          </div>

          {footer ? (
            <DialogFooter className="shrink-0 border-t border-border px-6 py-4">
              {footer}
            </DialogFooter>
          ) : null}

          <DialogPrimitive.Close
            type="button"
            disabled={closeLocked}
            aria-label={`Close ${title}`}
            className="absolute right-3 top-3 inline-flex size-11 items-center justify-center rounded-md text-text-secondary transition-colors duration-[160ms] hover:bg-surface-subtle hover:text-text-primary focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-45 cursor-pointer"
          >
            <X className="size-4" aria-hidden="true" />
          </DialogPrimitive.Close>
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}
