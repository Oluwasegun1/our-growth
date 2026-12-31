import { Suspense } from "react";
import type { Metadata } from "next";
import { BarChart3, MessageCircleHeart, PenLine } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { SectionHeader } from "@/components/shared/section-header";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingState } from "@/components/shared/loading-state";
import { ReflectionCard } from "@/components/cards/reflection-card";
import { WeeklyOverviewChart } from "@/features/dashboard/weekly-overview-chart";
import { getDashboardLiveData } from "@/features/dashboard/queries";

export const metadata: Metadata = {
  title: "Reviews",
};

async function ReviewsLiveContent() {
  const data = await getDashboardLiveData();

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={data.weekRangeLabel}
        title="Reviews"
        description="Step back together to notice what happened, reflect calmly, and decide what deserves care next."
      />

      <section aria-labelledby="reflections-heading" className="space-y-3">
        <SectionHeader
          id="reflections-heading"
          title="Shared reflections this week"
          description="Thoughts captured for weekly review in your shared notebook."
        />
        {data.weekReflections.length === 0 ? (
          <EmptyState
            size="sm"
            icon={<PenLine />}
            title="No reflections written this week yet"
            description="Open the Add button and select Notebook reflection to capture a thought for your weekly review."
          />
        ) : (
          <div className="space-y-3">
            {data.weekReflections.map((item) => (
              <ReflectionCard
                key={item.id}
                prompt={item.title || item.category}
                excerpt={item.content}
                authorLabel={item.authorName}
                dateLabel={item.reflectionDate}
                visibility={item.visibility}
              />
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="mutual-heading" className="space-y-3">
        <SectionHeader
          id="mutual-heading"
          title="Relationship check-in"
          description="Answers open together once both of you have had a quiet moment to write."
        />
        <EmptyState
          size="sm"
          icon={<MessageCircleHeart />}
          title="Mutual check-in reveal is coming soon"
          description="Sealed partner check-ins will unlock once client-side encryption (Milestone 07) is enabled, so private answers are never stored in plaintext."
        />
      </section>

      <section aria-labelledby="rhythm-heading" className="space-y-3">
        <SectionHeader
          id="rhythm-heading"
          title="Weekly rhythm"
          description="A calm visual summary of planned vs. completed commitments."
        />
        {data.totalWeekCommitments === 0 ? (
          <EmptyState
            size="sm"
            icon={<BarChart3 />}
            title="No commitments logged this week yet"
            description="Once you add daily commitments for this week, your calm rhythm chart will appear here automatically."
          />
        ) : (
          <WeeklyOverviewChart data={data.weeklyOverview} />
        )}
      </section>
    </div>
  );
}

export default function ReviewsPage() {
  return (
    <Suspense
      fallback={<LoadingState variant="page" rows={3} label="Loading reviews" />}
    >
      <ReviewsLiveContent />
    </Suspense>
  );
}
