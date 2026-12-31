import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { BrandMark } from "@/components/layout/brand-mark";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ShowcaseClient } from "@/app/design-system/showcase-client";

export const metadata: Metadata = {
  title: "Design System Showcase",
};

export default function DesignSystemShowcasePage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return (
    <div className="min-h-dvh bg-background text-text-primary">
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur-xs">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link href="/dashboard">
              <BrandMark />
            </Link>
            <Badge variant="outline">Dev only</Badge>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button asChild variant="outline" size="sm">
              <Link href="/dashboard">
                <ArrowLeft className="size-3.5" aria-hidden="true" />
                <span>Back to app</span>
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <PageHeader
          eyebrow="Our Growth Design Language"
          title="Design System Showcase"
          description="Living reference of official colour tokens, Newsreader + Figtree typography, spacing, forms, cards, feedback, and Our Growth-specific components."
        />
        <ShowcaseClient />
      </main>
    </div>
  );
}
