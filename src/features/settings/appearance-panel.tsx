"use client";

import * as React from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useHydrated } from "@/hooks/use-hydrated";
import { cn } from "@/lib/utils";

const THEME_OPTIONS = [
  {
    value: "light",
    label: "Light",
    description: "Warm paper background (#FAF7F2) with deep ink contrast.",
    icon: Sun,
  },
  {
    value: "dark",
    label: "Dark",
    description: "Quiet evening slate (#15141C) tuned for low-light reading.",
    icon: Moon,
  },
  {
    value: "system",
    label: "System",
    description: "Automatically follows your device appearance setting.",
    icon: Monitor,
  },
] as const;

export function AppearancePanel() {
  const { theme = "system", setTheme } = useTheme();
  const hydrated = useHydrated();

  const activeTheme = hydrated ? theme : "system";

  return (
    <Card>
      <CardHeader>
        <CardTitle>Theme preference</CardTitle>
        <CardDescription>
          Choose how Our Growth looks on this device. Your choice is saved
          locally and applied immediately.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div
          role="radiogroup"
          aria-label="Color theme"
          className="grid gap-3 sm:grid-cols-3"
        >
          {THEME_OPTIONS.map((option) => {
            const Icon = option.icon;
            const selected = activeTheme === option.value;

            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setTheme(option.value)}
                className={cn(
                  "flex min-h-28 flex-col items-start gap-2 rounded-lg border p-4 text-left transition-colors duration-[160ms] cursor-pointer",
                  selected
                    ? "border-primary bg-primary-soft/60 text-ink"
                    : "border-line bg-background text-muted-ink hover:bg-surface-subtle hover:text-ink",
                )}
              >
                <span
                  className={cn(
                    "flex size-9 items-center justify-center rounded-md",
                    selected
                      ? "bg-primary text-primary-foreground"
                      : "bg-surface text-muted-ink border border-line",
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <span className="text-sm font-medium text-ink">
                  {option.label}
                </span>
                <span className="text-xs leading-relaxed text-muted-ink">
                  {option.description}
                </span>
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
