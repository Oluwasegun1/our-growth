import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, Clock, MapPin } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingState } from "@/components/shared/loading-state";
import { VisibilityControl } from "@/components/shared/visibility-control";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { AppButton } from "@/components/ui/app-button";
import { getWorkspaceSessionContext } from "@/features/auth/queries";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  ACTIVITY_TYPE_OPTIONS,
  labelFor,
} from "@/features/quick-actions/config/options";
import type { VisibilityScope } from "@/types/domain";

export const metadata: Metadata = {
  title: "Calendar",
};

async function CalendarListContent() {
  const ctx = await getWorkspaceSessionContext();
  if (!ctx.workspace) {
    return (
      <EmptyState
        icon={<CalendarDays />}
        title="No active workspace yet"
        description="Complete setup to start scheduling activities."
        action={
          <AppButton asChild variant="outline">
            <Link href="/setup">Complete setup</Link>
          </AppButton>
        }
      />
    );
  }

  const supabase = await createServerSupabaseClient();
  const { data: activities } = await supabase
    .from("activities")
    .select("*")
    .eq("workspace_id", ctx.workspace.id)
    .order("activity_date", { ascending: true })
    .order("start_time", { ascending: true });

  const items = activities ?? [];

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<CalendarDays />}
        title="Nothing scheduled yet"
        description="Use Quick Actions (the Add button) to schedule a study block, walk, prayer meeting, or book talk."
        action={
          <AppButton asChild variant="outline">
            <Link href="/dashboard">Return to Today</Link>
          </AppButton>
        }
      />
    );
  }

  return (
    <div className="space-y-3">
      {items.map((activity) => (
        <Card key={activity.id}>
          <CardContent className="space-y-2 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge variant="accent">
                {labelFor(ACTIVITY_TYPE_OPTIONS, activity.activity_type)}
              </Badge>
              <VisibilityControl
                value={activity.visibility as VisibilityScope}
                readOnly
              />
            </div>
            <h3 className="font-serif text-base font-medium text-text-primary">
              {activity.title}
            </h3>
            {activity.description ? (
              <p className="type-caption text-text-secondary">
                {activity.description}
              </p>
            ) : null}
            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-text-secondary">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="size-3.5 text-text-muted" aria-hidden="true" />
                <span>{activity.activity_date}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Clock className="size-3.5 text-text-muted" aria-hidden="true" />
                <span>
                  {activity.start_time.slice(0, 5)}
                  {activity.end_time ? ` – ${activity.end_time.slice(0, 5)}` : ""}
                </span>
              </span>
              {activity.location ? (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-3.5 text-text-muted" aria-hidden="true" />
                  <span>{activity.location}</span>
                </span>
              ) : null}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function CalendarPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Shared rhythm"
        title="Calendar"
        description="Scheduled study blocks, walks, reading discussions, and quiet time at a glance."
      />
      <Suspense fallback={<LoadingState rows={3} label="Loading activities" />}>
        <CalendarListContent />
      </Suspense>
    </div>
  );
}
