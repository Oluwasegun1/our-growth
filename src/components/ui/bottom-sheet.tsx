"use client";

import * as React from "react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { Loader2, X } from "lucide-react";
import {
  Sheet,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetOverlay,
  SheetPortal,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export interface BottomSheetProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Optional trigger wrapped with `asChild`. */
  trigger?: React.ReactNode;
  /** Accessible sheet heading. */
  title: string;
  /** Supporting subtitle; falls back to an `sr-only` description for screen readers if omitted. */
  description?: string;
  srOnlyDescription?: string;
  /** Optional header badge or autosave indicator rendered alongside the title. */
  headerMeta?: React.ReactNode;
  /** Sticky bottom action bar respecting mobile safe-area insets. */
  footer?: React.ReactNode;
  /** Blocks backdrop/Escape/close-button dismissal (automatically active when `loading` is true). */
  preventClose?: boolean;
  /** Marks the sheet as busy during submission and locks dismissal. */
  loading?: boolean;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}

export function BottomSheet({
  open,
  defaultOpen,
  onOpenChange,
  trigger,
  title,
  description,
  srOnlyDescription,
  headerMeta,
  footer,
  preventClose = false,
  loading = false,
  children,
  className,
  bodyClassName,
}: BottomSheetProps) {
  const closeLocked = preventClose || loading;

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen && closeLocked) return;
    onOpenChange?.(nextOpen);
  }

  return (
    <Sheet
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={handleOpenChange}
    >
      {trigger ? <SheetTrigger asChild>{trigger}</SheetTrigger> : null}
      <SheetPortal>
        <SheetOverlay />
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
            "fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[90dvh] w-full max-w-xl flex-col rounded-t-[20px] border-t border-x border-border bg-surface-elevated text-text-primary shadow-dialog transition ease-out duration-[200ms] data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom",
            className,
          )}
        >
          <div className="shrink-0 px-6 pt-3">
            <div
              aria-hidden="true"
              className="mx-auto mb-3 h-1 w-10 rounded-full bg-border-strong"
            />
            <SheetHeader className="border-b border-border pb-4 pr-10">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <SheetTitle>{title}</SheetTitle>
                  {loading ? (
                    <Loader2
                      className="size-4 shrink-0 animate-spin text-text-muted"
                      aria-hidden="true"
                    />
                  ) : null}
                </div>
                {headerMeta ? <div>{headerMeta}</div> : null}
              </div>
              {description ? (
                <SheetDescription>{description}</SheetDescription>
              ) : (
                <SheetDescription className="sr-only">
                  {srOnlyDescription ?? title}
                </SheetDescription>
              )}
            </SheetHeader>
          </div>

          <div
            className={cn(
              "min-h-0 flex-1 overflow-y-auto px-6 py-5",
              !footer && "pb-[max(1.5rem,env(safe-area-inset-bottom))]",
              bodyClassName,
            )}
          >
            {children}
          </div>

          {footer ? (
            <SheetFooter className="mt-0 shrink-0 border-t border-border px-6 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
              {footer}
            </SheetFooter>
          ) : null}

          <DialogPrimitive.Close
            type="button"
            disabled={closeLocked}
            aria-label={`Close ${title}`}
            className="absolute right-3 top-4 inline-flex size-11 items-center justify-center rounded-md text-text-secondary transition-colors duration-[160ms] hover:bg-surface-subtle hover:text-text-primary focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-45 cursor-pointer"
          >
            <X className="size-4" aria-hidden="true" />
          </DialogPrimitive.Close>
        </DialogPrimitive.Content>
      </SheetPortal>
    </Sheet>
  );
}
