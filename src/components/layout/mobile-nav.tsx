"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FolderKanban, Plus, Settings, Users } from "lucide-react";
import { BrandMark } from "@/components/layout/brand-mark";
import { PRIMARY_NAV_ITEMS } from "@/components/layout/nav-items";
import { NavigationItem } from "@/components/navigation/navigation-item";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { cn } from "@/lib/utils";

interface MobileNavProps {
  onOpenQuickAdd: () => void;
}

export function MobileTopBar() {
  const pathname = usePathname();
  const isPlans = pathname.startsWith("/plans");
  const isPeople = pathname.startsWith("/people");
  const isSettings = pathname.startsWith("/settings");

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur-xs md:hidden">
      <Link
        href="/dashboard"
        className="rounded-md focus-visible:outline-2 focus-visible:outline-ring"
      >
        <BrandMark />
      </Link>
      <div className="flex items-center gap-0.5">
        <Link
          href="/plans"
          aria-label="Plans and savings"
          aria-current={isPlans ? "page" : undefined}
          className={cn(
            "inline-flex size-11 items-center justify-center rounded-md transition-colors duration-[160ms] focus-visible:outline-2 focus-visible:outline-ring",
            isPlans
              ? "bg-primary-subtle text-primary"
              : "text-text-secondary hover:bg-surface-subtle hover:text-text-primary",
          )}
        >
          <FolderKanban className="size-4" aria-hidden="true" />
        </Link>
        <Link
          href="/people"
          aria-label="People and workspace"
          aria-current={isPeople ? "page" : undefined}
          className={cn(
            "inline-flex size-11 items-center justify-center rounded-md transition-colors duration-[160ms] focus-visible:outline-2 focus-visible:outline-ring",
            isPeople
              ? "bg-primary-subtle text-primary"
              : "text-text-secondary hover:bg-surface-subtle hover:text-text-primary",
          )}
        >
          <Users className="size-4" aria-hidden="true" />
        </Link>
        <ThemeToggle />
        <Link
          href="/settings"
          aria-label="Settings"
          aria-current={isSettings ? "page" : undefined}
          className={cn(
            "inline-flex size-11 items-center justify-center rounded-md transition-colors duration-[160ms] focus-visible:outline-2 focus-visible:outline-ring",
            isSettings
              ? "bg-primary-subtle text-primary"
              : "text-text-secondary hover:bg-surface-subtle hover:text-text-primary",
          )}
        >
          <Settings className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </header>
  );
}

export function MobileBottomNav({ onOpenQuickAdd }: MobileNavProps) {
  const pathname = usePathname();

  return (
    <>
      <div className="fixed bottom-20 right-4 z-40 md:hidden">
        <button
          type="button"
          onClick={onOpenQuickAdd}
          aria-label="Add new notebook entry"
          className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm transition-colors duration-[160ms] hover:bg-primary-hover active:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring cursor-pointer"
        >
          <Plus className="size-4" aria-hidden="true" />
          <span>Add</span>
        </button>
      </div>

      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/98 px-2 pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <ul className="mx-auto grid max-w-lg grid-cols-5">
          {PRIMARY_NAV_ITEMS.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <li key={item.href}>
                <NavigationItem
                  href={item.href}
                  label={item.label}
                  icon={item.icon}
                  active={isActive}
                  variant="bottom"
                />
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
