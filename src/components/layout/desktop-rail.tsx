"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus, Settings } from "lucide-react";
import { BrandMark } from "@/components/layout/brand-mark";
import {
  COLLABORATION_NAV_ITEMS,
  PRIMARY_NAV_ITEMS,
} from "@/components/layout/nav-items";
import { NavigationItem } from "@/components/navigation/navigation-item";
import { AppButton } from "@/components/ui/app-button";
import { Avatar } from "@/components/ui/avatar";
import { AvatarGroup } from "@/components/ui/avatar-group";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/shared/theme-toggle";

export interface RailWorkspaceFooter {
  title: string;
  subtitle: string;
  members?: readonly {
    id: string;
    name: string;
    initials: string;
    avatarUrl?: string | null;
  }[];
}

interface DesktopRailProps {
  onOpenQuickAdd: () => void;
  workspaceFooter?: RailWorkspaceFooter;
}

export function DesktopRail({
  onOpenQuickAdd,
  workspaceFooter,
}: DesktopRailProps) {
  const pathname = usePathname();
  const footerTitle = workspaceFooter?.title ?? "Our Growth";
  const footerSubtitle = workspaceFooter?.subtitle ?? "Shared workspace";
  const members = workspaceFooter?.members ?? [];

  return (
    <aside
      aria-label="Primary navigation"
      className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-border bg-surface px-3.5 py-5 md:flex"
    >
      <div className="flex items-center justify-between px-1.5">
        <Link
          href="/dashboard"
          className="rounded-md focus-visible:outline-2 focus-visible:outline-ring"
        >
          <BrandMark />
        </Link>
        <ThemeToggle />
      </div>

      <div className="mt-5">
        <AppButton
          type="button"
          fullWidth
          leftIcon={<Plus className="size-4" />}
          onClick={onOpenQuickAdd}
          className="justify-start gap-2.5"
        >
          New entry
        </AppButton>
      </div>

      <nav className="mt-5 flex-1 space-y-4" aria-label="Workspace sections">
        <div className="space-y-1">
          {PRIMARY_NAV_ITEMS.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <NavigationItem
                key={item.href}
                href={item.href}
                label={item.label}
                icon={item.icon}
                active={isActive}
                variant="rail"
              />
            );
          })}
        </div>

        <div className="space-y-1 border-t border-border pt-3">
          <p className="px-3 pb-1 text-[11px] font-medium uppercase tracking-wider text-text-muted">
            Together
          </p>
          {COLLABORATION_NAV_ITEMS.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <NavigationItem
                key={item.href}
                href={item.href}
                label={item.label}
                icon={item.icon}
                active={isActive}
                variant="rail"
              />
            );
          })}
        </div>
      </nav>

      <div className="mt-auto space-y-3 pt-4">
        <Separator />
        <NavigationItem
          href="/settings"
          label="Settings"
          icon={Settings}
          active={pathname.startsWith("/settings")}
          variant="rail"
        />

        <Link
          href="/people"
          className="flex items-center gap-3 rounded-lg border border-border bg-background px-3 py-2.5 transition-colors duration-[160ms] hover:bg-surface-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {members.length > 1 ? (
            <AvatarGroup
              size="xs"
              items={members.map((m, idx) => ({
                id: m.id,
                name: m.name,
                initials: m.initials,
                src: m.avatarUrl,
                tone: idx === 0 ? "primary" : "accent",
              }))}
            />
          ) : members.length === 1 ? (
            <Avatar
              name={members[0].name}
              initials={members[0].initials}
              src={members[0].avatarUrl}
              size="sm"
            />
          ) : (
            <Avatar name={footerTitle} initials="OG" size="sm" />
          )}

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-text-primary">
              {footerTitle}
            </p>
            <p className="truncate text-xs text-text-secondary">
              {footerSubtitle}
            </p>
          </div>
        </Link>
      </div>
    </aside>
  );
}
