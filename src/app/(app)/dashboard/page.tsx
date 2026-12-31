import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { SectionHeader } from "@/components/shared/section-header";
import { GoalCard } from "@/components/shared/goal-card";
import { VisibilityControl } from "@/components/shared/visibility-control";
import { WeekStrip } from "@/components/growth/week-strip";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CommitmentsSection } from "@/features/dashboard/commitments-section";
import { QuickCheckInCard } from "@/features/dashboard/quick-checkin-card";
import {
  MOCK_ACTIVE_GOALS,
  MOCK_COMMITMENTS,
  MOCK_TODAYS_FOCUS,
  MOCK_UPCOMING_ACTIVITIES,
  MOCK_WEEK_STRIP,
} from "@/features/dashboard/mock-data";

export const metadata: Metadata = {
  title: "Today",
};

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      {/* Sample data preview banner */}
      <div
        role="note"
        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-surface-subtle px-4 py-2.5 text-xs text-text-secondary"
      >
        <span>
          <strong className="font-medium text-text-primary">
            Design preview:
          </strong>{" "}
          Showing temporary sample data. Live workspace sync arrives in upcoming
          milestones.
        </span>
        <Badge variant="outline">Mock data</Badge>
      </div>

      {/* Welcome message */}
      <PageHeader
        eyebrow={MOCK_TODAYS_FOCUS.dateLabel}
        title={MOCK_TODAYS_FOCUS.greeting}
        description="Growing together, building intentionally — here is what deserves your attention today."
        actions={
          <Button asChild variant="outline" size="sm">
            <Link href="/reviews">Weekly review</Link>
          </Button>
        }
      />

      {/* Calm week rhythm strip */}
      <WeekStrip days={MOCK_WEEK_STRIP} />

      {/* Today's focus */}
      <section aria-labelledby="focus-heading" className="space-y-3">
        <SectionHeader
          title="Today's focus"
          action={
            <VisibilityControl value={MOCK_TODAYS_FOCUS.visibility} readOnly />
          }
        />
        <Card className="border-primary/20 bg-surface">
          <CardContent className="flex items-start gap-3.5 p-5">
            <span
              aria-hidden="true"
              className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-md bg-accent-subtle text-accent"
            >
              <Sparkles className="size-4" />
            </span>
            <p
              id="focus-heading"
              className="type-editorial text-text-primary"
            >
              &ldquo;{MOCK_TODAYS_FOCUS.intention}&rdquo;
            </p>
          </CardContent>
        </Card>
      </section>

      {/* Today's commitments */}
      <CommitmentsSection initialCommitments={MOCK_COMMITMENTS} />

      {/* Quick reflective check-in */}
      <section aria-label="Quick check-in" className="space-y-3">
        <SectionHeader
          title="Quick check-in"
          description="Reflect briefly when you have a quiet moment."
        />
        <QuickCheckInCard />
      </section>

      {/* Relevant active goal context */}
      <section aria-labelledby="goals-heading" className="space-y-3">
        <SectionHeader
          title="Active goal context"
          description="Shared and personal milestones currently in motion."
          action={
            <Button asChild variant="ghost" size="sm">
              <Link href="/goals">View all</Link>
            </Button>
          }
        />
        <div id="goals-heading" className="space-y-3">
          {MOCK_ACTIVE_GOALS.map((goal) => (
            <GoalCard key={goal.id} goal={goal} />
          ))}
        </div>
      </section>

      {/* Upcoming activities */}
      <section aria-labelledby="upcoming-heading" className="space-y-3">
        <SectionHeader
          title="Upcoming activities"
          description="Intentional time already set aside on your shared calendar."
          action={
            <Button asChild variant="ghost" size="sm">
              <Link href="/calendar">Open calendar</Link>
            </Button>
          }
        />
        <Card>
          <CardContent className="divide-y divide-border p-0">
            {MOCK_UPCOMING_ACTIVITIES.map((activity) => (
              <div
                key={activity.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
              >
                <div className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md bg-surface-subtle text-text-secondary"
                  >
                    <CalendarDays className="size-4" />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-text-primary">
                      {activity.title}
                    </p>
                    <p className="type-caption text-text-secondary">
                      {activity.dateLabel} · {activity.timeLabel} ·{" "}
                      {activity.domain}
                    </p>
                  </div>
                </div>
                <VisibilityControl value={activity.visibility} readOnly />
              </div>
            ))}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
