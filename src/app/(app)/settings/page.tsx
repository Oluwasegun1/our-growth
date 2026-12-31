import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SETTINGS_SECTIONS } from "@/features/settings/settings-sections";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Settings",
};

export default function SettingsIndexPage() {
  return (
    <Card>
      <CardContent className="divide-y divide-line p-0">
        {SETTINGS_SECTIONS.map((section) => {
          const Icon = section.icon;
          return (
            <Link
              key={section.href}
              href={section.href}
              className="flex min-h-16 items-center justify-between gap-4 px-5 py-4 transition-colors duration-[160ms] hover:bg-surface-subtle"
            >
              <div className="flex items-start gap-3.5">
                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-md bg-primary-soft text-primary">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-medium text-ink">
                    {section.label}
                  </p>
                  <p className="text-xs leading-relaxed text-muted-ink">
                    {section.description}
                  </p>
                </div>
              </div>
              <ChevronRight
                className="size-4 shrink-0 text-muted-ink"
                aria-hidden="true"
              />
            </Link>
          );
        })}
      </CardContent>
    </Card>
  );
}
