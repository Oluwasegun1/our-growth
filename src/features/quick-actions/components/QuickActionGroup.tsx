"use client";

import * as React from "react";
import { QuickActionItem } from "@/features/quick-actions/components/QuickActionItem";
import type { QuickActionDefinition } from "@/features/quick-actions/types/quick-actions";

export interface QuickActionGroupProps {
  label: string;
  actions: readonly QuickActionDefinition[];
  onSelect: (action: QuickActionDefinition) => void;
  compact?: boolean;
}

export function QuickActionGroup({
  label,
  actions,
  onSelect,
  compact = false,
}: QuickActionGroupProps) {
  const headingId = React.useId();

  if (actions.length === 0) return null;

  return (
    <section aria-labelledby={headingId} className="space-y-2">
      <h3
        id={headingId}
        className="px-0.5 text-xs font-medium uppercase tracking-wider text-text-muted"
      >
        {label}
      </h3>
      <div className="space-y-2">
        {actions.map((action) => (
          <QuickActionItem
            key={action.id}
            action={action}
            onSelect={onSelect}
            compact={compact}
          />
        ))}
      </div>
    </section>
  );
}
