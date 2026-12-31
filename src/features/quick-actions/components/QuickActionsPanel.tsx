"use client";

import { ChevronDown, ChevronUp, SearchX } from "lucide-react";
import { AppButton } from "@/components/ui/app-button";
import { EmptyState } from "@/components/shared/empty-state";
import { QuickActionGroup } from "@/features/quick-actions/components/QuickActionGroup";
import { QuickActionItem } from "@/features/quick-actions/components/QuickActionItem";
import { QuickActionSearch } from "@/features/quick-actions/components/QuickActionSearch";
import type { QuickActionDefinition } from "@/features/quick-actions/types/quick-actions";

export interface QuickActionsPanelProps {
  query: string;
  onQueryChange: (value: string) => void;
  showAll: boolean;
  onToggleShowAll: () => void;
  primaryActions: readonly QuickActionDefinition[];
  groupedActions: readonly {
    id: string;
    label: string;
    actions: readonly QuickActionDefinition[];
  }[];
  onSelect: (action: QuickActionDefinition) => void;
}

export function QuickActionsPanel({
  query,
  onQueryChange,
  showAll,
  onToggleShowAll,
  primaryActions,
  groupedActions,
  onSelect,
}: QuickActionsPanelProps) {
  const isSearching = query.trim().length > 0;
  const showingExpanded = showAll || isSearching;

  return (
    <div className="space-y-4">
      <QuickActionSearch value={query} onChange={onQueryChange} />

      {!showingExpanded ? (
        <div className="space-y-4">
          <section aria-label="Primary actions" className="space-y-2">
            {primaryActions.map((action) => (
              <QuickActionItem
                key={action.id}
                action={action}
                onSelect={onSelect}
              />
            ))}
          </section>

          <AppButton
            type="button"
            variant="ghost"
            fullWidth
            rightIcon={<ChevronDown />}
            onClick={onToggleShowAll}
            className="text-text-secondary hover:text-text-primary"
          >
            View all actions
          </AppButton>
        </div>
      ) : (
        <div className="space-y-5">
          {groupedActions.length === 0 ? (
            <EmptyState
              size="sm"
              icon={<SearchX />}
              title="No matching actions"
              description={`No quick action matched "${query.trim()}". Try another word like goal, prayer, reading, or savings.`}
              actionLabel="Clear search"
              onAction={() => onQueryChange("")}
            />
          ) : (
            groupedActions.map((group) => (
              <QuickActionGroup
                key={group.id}
                label={group.label}
                actions={group.actions}
                onSelect={onSelect}
                compact
              />
            ))
          )}

          {!isSearching ? (
            <AppButton
              type="button"
              variant="ghost"
              fullWidth
              rightIcon={<ChevronUp />}
              onClick={onToggleShowAll}
              className="text-text-secondary hover:text-text-primary"
            >
              Show fewer actions
            </AppButton>
          ) : null}
        </div>
      )}
    </div>
  );
}
