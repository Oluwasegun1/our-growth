"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { NavigationItem } from "@/components/navigation/navigation-item";
import { SETTINGS_SECTIONS } from "@/features/settings/settings-sections";

export function SettingsNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Settings sections"
      className="flex gap-1.5 overflow-x-auto pb-1 hide-scrollbar"
    >
      {SETTINGS_SECTIONS.map((item) => (
        <NavigationItem
          key={item.href}
          href={item.href}
          label={item.label}
          icon={item.icon}
          active={pathname === item.href}
          variant="pill"
        />
      ))}
    </nav>
  );
}
