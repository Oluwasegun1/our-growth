import * as React from "react";
import { cn } from "@/lib/utils";

export interface BrandMarkProps {
  compact?: boolean;
  className?: string;
}

export function BrandMark({ compact = false, className }: BrandMarkProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        aria-hidden="true"
        className="flex size-8 shrink-0 items-center justify-center rounded-md border border-line bg-primary-soft text-primary"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 20V8" />
          <path d="M12 12c0-4 3-6.5 7-7 0 4-2.5 7-7 7Z" />
          <path d="M12 15c0-3.5-2.5-5.5-6-6 0 3.5 2 6 6 6Z" />
        </svg>
      </span>
      {!compact ? (
        <span className="flex flex-col leading-none">
          <span className="font-serif text-base font-medium tracking-tight text-ink">
            Our Growth
          </span>
          <span className="mt-0.5 text-[11px] text-muted-ink">
            Shared notebook
          </span>
        </span>
      ) : null}
    </span>
  );
}
