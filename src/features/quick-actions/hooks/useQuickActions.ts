"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  QUICK_ACTIONS,
  QUICK_ACTION_GROUPS,
  searchQuickActions,
} from "@/features/quick-actions/config/quick-actions";
import type {
  QuickActionDefinition,
  QuickActionId,
} from "@/features/quick-actions/types/quick-actions";

export function useQuickActions(onNavigateAway?: () => void) {
  const router = useRouter();
  const [query, setQuery] = React.useState("");
  const [showAll, setShowAll] = React.useState(false);
  const [activeActionId, setActiveActionId] =
    React.useState<QuickActionId | null>(null);

  const primaryActions = React.useMemo(
    () => QUICK_ACTIONS.filter((a) => a.primary),
    [],
  );

  const filteredActions = React.useMemo(
    () => searchQuickActions(query),
    [query],
  );

  const groupedActions = React.useMemo(() => {
    return QUICK_ACTION_GROUPS.map((group) => ({
      ...group,
      actions: filteredActions.filter((a) => a.group === group.id),
    })).filter((group) => group.actions.length > 0);
  }, [filteredActions]);

  const activeAction = React.useMemo(
    () => QUICK_ACTIONS.find((a) => a.id === activeActionId) ?? null,
    [activeActionId],
  );

  function selectAction(action: QuickActionDefinition) {
    if (action.presentation === "page") {
      reset();
      onNavigateAway?.();
      router.push(`/new/${action.id}`);
      return;
    }
    setActiveActionId(action.id);
  }

  function closeForm() {
    setActiveActionId(null);
  }

  function reset() {
    setQuery("");
    setShowAll(false);
    setActiveActionId(null);
  }

  return {
    query,
    setQuery,
    showAll,
    setShowAll,
    primaryActions,
    filteredActions,
    groupedActions,
    activeAction,
    activeActionId,
    selectAction,
    closeForm,
    reset,
  };
}
