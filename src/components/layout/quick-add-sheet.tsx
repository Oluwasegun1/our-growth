"use client";

import * as React from "react";
import { ArrowLeft } from "lucide-react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { AppButton } from "@/components/ui/app-button";
import { QuickActionsPanel } from "@/features/quick-actions/components/QuickActionsPanel";
import { QuickActionFormHost } from "@/features/quick-actions/components/QuickActionFormHost";
import { useQuickActions } from "@/features/quick-actions/hooks/useQuickActions";

interface QuickAddSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function QuickAddSheet({ open, onOpenChange }: QuickAddSheetProps) {
  const qa = useQuickActions(() => {
    onOpenChange(false);
  });

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      qa.reset();
    }
    onOpenChange(nextOpen);
  }

  function handleFormSuccess() {
    qa.reset();
    onOpenChange(false);
  }

  const isFormOpen = Boolean(qa.activeAction);
  const isFullSheet = qa.activeAction?.presentation === "fullsheet";

  return (
    <BottomSheet
      open={open}
      onOpenChange={handleOpenChange}
      title={qa.activeAction ? qa.activeAction.title : "Quick actions"}
      description={
        qa.activeAction
          ? qa.activeAction.description
          : "Choose what you want to capture. Complex plans open on their own spacious page."
      }
      headerMeta={
        isFormOpen ? (
          <AppButton
            type="button"
            variant="ghost"
            size="sm"
            leftIcon={<ArrowLeft />}
            onClick={qa.closeForm}
          >
            All actions
          </AppButton>
        ) : undefined
      }
      className={isFullSheet ? "max-w-2xl" : "max-w-lg"}
    >
      {qa.activeAction ? (
        <QuickActionFormHost
          actionId={qa.activeAction.id}
          onSuccess={handleFormSuccess}
          onCancel={qa.closeForm}
        />
      ) : (
        <QuickActionsPanel
          query={qa.query}
          onQueryChange={qa.setQuery}
          showAll={qa.showAll}
          onToggleShowAll={() => qa.setShowAll((prev) => !prev)}
          primaryActions={qa.primaryActions}
          groupedActions={qa.groupedActions}
          onSelect={qa.selectAction}
        />
      )}
    </BottomSheet>
  );
}
