"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export interface ContextualNavItem {
  label: string;
  href: string;
  active?: boolean;
}

export interface ContextualNavProps {
  label: string;
  items: readonly ContextualNavItem[];
  className?: string;
}

export function ContextualNav({ label, items, className }: ContextualNavProps) {
  return (
    <nav
      aria-label={label}
      className={cn(
        "flex items-center gap-1 overflow-x-auto border-b border-border pb-px",
        className,
      )}
    >
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={item.active ? "page" : undefined}
          className={cn(
            "relative inline-flex min-h-11 shrink-0 items-center px-3 text-sm font-medium transition-colors duration-[160ms]",
            item.active
              ? "text-primary after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full after:bg-primary"
              : "text-text-secondary hover:text-text-primary",
          )}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
