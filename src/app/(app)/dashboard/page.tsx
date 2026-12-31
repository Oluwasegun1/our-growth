import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, Compass, Plus, Sparkles, UserPlus } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { SectionHeader } from "@/components/shared/section-header";
import { GoalCard } from "@/components/shared/goal-card";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingState } from "@/components/shared/loading-state";
import { VisibilityControl } from "@/components/shared/visibility-control";
import { WeekStrip } from "@/components/growth/week-strip";
import { AppButton } from "@/components/ui/app-button";
import { Card, CardContent } from "@/components/ui/card";
import { CommitmentsSection } from "@/features/dashboard/commitments-section";
import { QuickCheckInCard } from "@/features/dashboard/quick-checkin-card";
import { getDashboardLiveData } from "@/features/dashboard/queries";

export const metadata: Metadata = {
  title: "Today",
};

async function DashboardLiveContent() {
  const data = await getDashboardLiveData();

  return (
    <div className="space-y-8">
      {/* Welcome message */}
      <PageHeader
        eyebrow={data.dateLabel}
        title={data.greeting}
        description="Growing together, building intentionally — here is what deserves your attention today."
        actions={
          <AppButton asChild variant="outline" size="sm">
            <Link href="/reviews">Weekly review</Link>
          </AppButton>
        }
      />

      {/* Calm week rhythm strip */}
      <WeekStrip days={data.weekStrip} />

      {data.canInvitePartner ? (
        <Card className="border-primary/20 bg-primary-subtle/35">
          <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="space-y-0.5">
              <p className="text-sm font-medium text-text-primary">
                Share this workspace with your partner
              </p>
              <p className="type-caption text-text-secondary">
                Invite them when you are ready — private goals and reflections
                remain private unless explicitly shared.
              </p>
            </div>
            <AppButton asChild size="sm" variant="outline" leftIcon={<UserPlus />}>
              <Link href="/people">Invite partner</Link>
            </AppButton>
          </CardContent>
        </Card>
      ) : null}

      {/* Today's focus / latest shared reflection */}
      <section aria-labelledby="focus-heading" className="space-y-3">
        <SectionHeader
          id="focus-heading"
          title="Today's focus"
          action={
            data.latestFocus ? (
              <VisibilityControl
                value={data.latestFocus.visibility}
                readOnly
              />
            ) : undefined
          }
        />
        {data.latestFocus ? (
          <Card className="border-primary/20 bg-surface">
            <CardContent className="flex items-start gap-3.5 p-5">
              <span
                aria-hidden="true"
                className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-md bg-accent-subtle text-accent"
              >
                <Sparkles className="size-4" />
              </span>
              <div className="min-w-0 space-y-1">
                {data.latestFocus.title ? (
                  <p className="text-xs font-medium text-text-secondary">
                    {data.latestFocus.title}
                  </p>
                ) : null}
                <p className="type-editorial text-text-primary">
                  &ldquo;{data.latestFocus.content}&rdquo;
                </p>
                <p className="type-caption text-text-muted">
                  {data.latestFocus.authorName} · {data.latestFocus.reflectionDate}
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <EmptyState
            size="sm"
            icon={<Sparkles />}
            title="No focus reflection yet this week"
            description="Open the Add button and choose Notebook reflection to set a calm intention for the day."
          />
        )}
      </section>

      {/* Today's commitments */}
      <CommitmentsSection initialCommitments={data.todayCommitments} />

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
          id="goals-heading"
          title="Active goal context"
          description="Shared and personal milestones currently in motion."
          action={
            <AppButton asChild variant="ghost" size="sm">
              <Link href="/goals">View all</Link>
            </AppButton>
          }
        />
        {data.activeGoals.length === 0 ? (
          <EmptyState
            size="sm"
            icon={<Compass />}
            title="No active goals yet"
            description="Create a personal or shared goal to keep your bigger direction visible here."
            action={
              <AppButton asChild variant="outline" size="sm" leftIcon={<Plus />}>
                <Link href="/new/goal">Create goal</Link>
              </AppButton>
            }
          />
        ) : (
          <div className="space-y-3">
            {data.activeGoals.map((goal) => (
              <GoalCard key={goal.id} goal={goal} />
            ))}
          </div>
        )}
      </section>

      {/* Upcoming activities */}
      <section aria-labelledby="upcoming-heading" className="space-y-3">
        <SectionHeader
          id="upcoming-heading"
          title="Upcoming activities"
          description="Intentional time already set aside on your shared calendar."
          action={
            <AppButton asChild variant="ghost" size="sm">
              <Link href="/calendar">Open calendar</Link>
            </AppButton>
          }
        />
        {data.upcomingActivities.length === 0 ? (
          <EmptyState
            size="sm"
            icon={<CalendarDays />}
            title="Nothing scheduled ahead"
            description="Use the Add button to schedule a study session, walk, prayer meeting, or book talk."
          />
        ) : (
          <Card>
            <CardContent className="divide-y divide-border p-0">
              {data.upcomingActivities.map((activity) => (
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
                        {activity.responsibilityLabel
                          ? ` · ${activity.responsibilityLabel}`
                          : ""}
                      </p>
                    </div>
                  </div>
                  <VisibilityControl value={activity.visibility} readOnly />
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </section>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <LoadingState variant="page" rows={3} label="Loading today's notebook" />
      }
    >
      <DashboardLiveContent />
    </Suspense>
  );
}
