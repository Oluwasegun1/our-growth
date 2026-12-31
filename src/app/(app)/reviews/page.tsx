import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { SectionHeader } from "@/components/shared/section-header";
import { ReviewSection } from "@/components/growth/review-section";
import { RevealCard } from "@/components/growth/reveal-card";
import { Badge } from "@/components/ui/badge";
import { WeeklyOverviewChart } from "@/features/dashboard/weekly-overview-chart";
import {
  MOCK_WEEKLY_OVERVIEW,
  MOCK_WEEKLY_REVIEW,
} from "@/features/dashboard/mock-data";

export const metadata: Metadata = {
  title: "Reviews",
};

export default function ReviewsPage() {
  return (
    <div className="space-y-8">
      <div
        role="note"
        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-surface-subtle px-4 py-2.5 text-xs text-text-secondary"
      >
        <span>
          <strong className="font-medium text-text-primary">
            Reflective review preview:
          </strong>{" "}
          Sample weekly review structure. Live review saving arrives in a later
          milestone.
        </span>
        <Badge variant="outline">Mock data</Badge>
      </div>

      <PageHeader
        eyebrow="Weekly & monthly reflection"
        title="Reviews"
        description="Step back together to notice what happened, reflect calmly, and decide what deserves care next."
      />

      <ReviewSection
        periodLabel="Week of Dec 28 – Jan 3"
        data={MOCK_WEEKLY_REVIEW}
      />

      <section aria-labelledby="mutual-heading" className="space-y-3">
        <SectionHeader
          title="Relationship check-in"
          description="Answers open together once both of you have had a quiet moment to write."
        />
        <div id="mutual-heading">
          <RevealCard
            prompt="What is one way you felt supported by each other this week?"
            partnerA={{ partnerName: "Ada", submitted: true }}
            partnerB={{ partnerName: "Tobi", submitted: false }}
          />
        </div>
      </section>

      <section aria-labelledby="rhythm-heading" className="space-y-3">
        <SectionHeader
          title="Weekly rhythm"
          description="A calm visual summary of planned vs. completed commitments."
        />
        <div id="rhythm-heading">
          <WeeklyOverviewChart data={MOCK_WEEKLY_OVERVIEW} />
        </div>
      </section>
    </div>
  );
}
