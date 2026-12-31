"use client";

import * as React from "react";
import {
  DesktopRail,
  type RailWorkspaceFooter,
} from "@/components/layout/desktop-rail";
import { MobileBottomNav, MobileTopBar } from "@/components/layout/mobile-nav";
import { QuickAddSheet } from "@/components/layout/quick-add-sheet";

export interface AppShellProps {
  children: React.ReactNode;
  workspaceFooter?: RailWorkspaceFooter;
}

export function AppShell({ children, workspaceFooter }: AppShellProps) {
  const [quickAddOpen, setQuickAddOpen] = React.useState(false);

  return (
    <div className="flex min-h-dvh w-full bg-background text-text-primary">
      <DesktopRail
        onOpenQuickAdd={() => setQuickAddOpen(true)}
        workspaceFooter={workspaceFooter}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <MobileTopBar />

        <main
          id="main-content"
          className="mx-auto w-full max-w-[720px] flex-1 px-4 py-6 pb-32 sm:px-6 md:py-8 md:pb-12 lg:px-8"
        >
          {children}
        </main>
      </div>

      <MobileBottomNav onOpenQuickAdd={() => setQuickAddOpen(true)} />
      <QuickAddSheet open={quickAddOpen} onOpenChange={setQuickAddOpen} />
    </div>
  );
}
