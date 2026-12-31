import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Growth",
};

export default function GrowthPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Study, books & conversation"
        title="Growth"
        description="Track shared books, Master's degree milestones, spiritual reflections, and intentional intellectual conversations."
      />
      <EmptyState
        icon={<BookOpen className="size-5" aria-hidden="true" />}
        title="Growth modules are planned for upcoming milestones"
        description="Dedicated reading logs, academic trackers, and conversation prompts will live here."
        action={
          <Button asChild variant="outline">
            <Link href="/dashboard">Return to Today preview</Link>
          </Button>
        }
      />
    </div>
  );
}
