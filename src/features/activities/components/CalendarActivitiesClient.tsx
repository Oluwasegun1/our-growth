"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Clock,
  MapPin,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { AppButton } from "@/components/ui/app-button";
import { AvatarGroup, type AvatarGroupItem } from "@/components/ui/avatar-group";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { DatePicker } from "@/components/forms/date-picker";
import { VisibilityControl } from "@/components/shared/visibility-control";
import {
  updateActivityStatusOrDateAction,
  updateRecordVisibilityAction,
} from "@/features/people/actions";
import {
  ACTIVITY_TYPE_OPTIONS,
  labelFor,
} from "@/features/quick-actions/config/options";
import { cn } from "@/lib/utils";
import type { VisibilityScope } from "@/types/domain";

export interface CalendarActivityItemView {
  id: string;
  title: string;
  description: string | null;
  notes: string | null;
  activityType: string;
  activityDate: string;
  startTime: string;
  endTime: string | null;
  location: string | null;
  status: string;
  visibility: VisibilityScope;
  createdBy: string;
  participantIds: string[];
  responsibleMode: string;
  responsibleUserId: string | null;
  goalTitle: string | null;
  projectName: string | null;
}

export interface CalendarMemberView {
  userId: string;
  displayName: string;
  initials: string;
  avatarUrl: string | null;
  isCurrentUser: boolean;
}

export interface CalendarActivitiesClientProps {
  currentUserId: string;
  members: CalendarMemberView[];
  activities: CalendarActivityItemView[];
}

export function CalendarActivitiesClient({
  currentUserId,
  members,
  activities,
}: CalendarActivitiesClientProps) {
  const router = useRouter();
  const [filter, setFilter] = React.useState<"all" | "shared" | "personal">(
    "all",
  );
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [rescheduleTarget, setRescheduleTarget] =
    React.useState<CalendarActivityItemView | null>(null);
  const [newDate, setNewDate] = React.useState("");
  const [rescheduling, setRescheduling] = React.useState(false);

  const memberById = React.useMemo(
    () => new Map(members.map((m) => [m.userId, m])),
    [members],
  );

  const filtered = activities.filter((a) => {
    if (filter === "shared") return a.visibility === "shared";
    if (filter === "personal") return a.visibility !== "shared";
    return true;
  });

  async function handleComplete(activity: CalendarActivityItemView) {
    setBusyId(activity.id);
    const nextStatus =
      activity.status === "completed" ? "planned" : "completed";
    const res = await updateActivityStatusOrDateAction({
      activityId: activity.id,
      status: nextStatus,
    });
    setBusyId(null);
    if (!res.ok) {
      toast.error(res.error ?? "Could not update activity.");
      return;
    }
    toast.success(
      nextStatus === "completed"
        ? "Activity marked completed"
        : "Activity reopened",
    );
    router.refresh();
  }

  async function handleRescheduleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!rescheduleTarget || !newDate) return;
    setRescheduling(true);
    const res = await updateActivityStatusOrDateAction({
      activityId: rescheduleTarget.id,
      status: "rescheduled",
      newDate,
    });
    setRescheduling(false);
    if (!res.ok) {
      toast.error(res.error ?? "Could not reschedule activity.");
      return;
    }
    toast.success(`Rescheduled to ${newDate}`);
    setRescheduleTarget(null);
    router.refresh();
  }

  async function handleVisibilityChange(id: string, next: VisibilityScope) {
    const res = await updateRecordVisibilityAction({
      table: "activities",
      id,
      visibility: next,
    });
    if (!res.ok) {
      toast.error(res.error ?? "Could not update visibility.");
      return;
    }
    toast.success("Visibility updated");
    router.refresh();
  }

  function buildAvatars(act: CalendarActivityItemView): AvatarGroupItem[] {
    const ids =
      act.participantIds.length > 0
        ? act.participantIds
        : act.visibility === "shared"
          ? members.map((m) => m.userId)
          : [act.createdBy];

    return ids.map((id) => {
      const m = memberById.get(id);
      return {
        id,
        name: m
          ? m.isCurrentUser
            ? `${m.displayName} (You)`
            : m.displayName
          : "Member",
        initials: m?.initials ?? "OG",
        src: m?.avatarUrl ?? null,
      };
    });
  }

  function responsibilityText(act: CalendarActivityItemView): string {
    if (act.responsibleMode === "shared") return "Both responsible";
    if (!act.responsibleUserId) return "Personal";
    if (act.responsibleUserId === currentUserId) return "Responsible: You";
    const name = memberById.get(act.responsibleUserId)?.displayName ?? "Partner";
    return `Responsible: ${name}`;
  }

  return (
    <div className="space-y-4">
      <div
        role="tablist"
        aria-label="Filter calendar events"
        className="inline-flex rounded-lg border border-border bg-surface-subtle p-1"
      >
        {(
          [
            { key: "all", label: `All (${activities.length})` },
            {
              key: "shared",
              label: `Shared (${activities.filter((a) => a.visibility === "shared").length})`,
            },
            {
              key: "personal",
              label: `Personal (${activities.filter((a) => a.visibility !== "shared").length})`,
            },
          ] as const
        ).map((tab) => {
          const active = filter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(tab.key)}
              className={cn(
                "min-h-9 rounded-md px-3.5 text-xs font-medium transition-colors cursor-pointer",
                active
                  ? "bg-surface text-text-primary shadow-xs"
                  : "text-text-secondary hover:text-text-primary",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="space-y-3">
        {filtered.map((activity) => {
          const isShared = activity.visibility === "shared";
          const isCompleted = activity.status === "completed";
          const isCreator = activity.createdBy === currentUserId;
          const avatars = buildAvatars(activity);

          return (
            <Card
              key={activity.id}
              className={cn(
                isShared && "border-primary/25",
                isCompleted && "bg-surface-subtle/45",
              )}
            >
              <CardContent className="space-y-3 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={isShared ? "primary" : "outline"}>
                      {isShared ? "Shared event" : "Personal event"}
                    </Badge>
                    <Badge variant="accent">
                      {labelFor(ACTIVITY_TYPE_OPTIONS, activity.activityType)}
                    </Badge>
                    {activity.status !== "planned" ? (
                      <Badge variant="outline" className="capitalize">
                        {activity.status.replace("_", " ")}
                      </Badge>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-2">
                    <AvatarGroup items={avatars} size="xs" />
                    <VisibilityControl
                      value={activity.visibility}
                      readOnly={!isCreator}
                      onChange={(next) =>
                        handleVisibilityChange(activity.id, next)
                      }
                    />
                  </div>
                </div>

                <div>
                  <h3
                    className={cn(
                      "font-serif text-base font-medium text-text-primary",
                      isCompleted && "line-through text-text-secondary",
                    )}
                  >
                    {activity.title}
                  </h3>
                  {activity.description ? (
                    <p className="mt-1 type-caption text-text-secondary">
                      {activity.description}
                    </p>
                  ) : null}
                  {activity.notes ? (
                    <p className="mt-1 text-xs text-text-secondary">
                      Notes: {activity.notes}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-2.5">
                  <div className="flex flex-wrap items-center gap-3 text-xs text-text-secondary">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays
                        className="size-3.5 text-text-muted"
                        aria-hidden="true"
                      />
                      <span>{activity.activityDate}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <Clock
                        className="size-3.5 text-text-muted"
                        aria-hidden="true"
                      />
                      <span>
                        {activity.startTime.slice(0, 5)}
                        {activity.endTime
                          ? ` – ${activity.endTime.slice(0, 5)}`
                          : ""}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Users
                        className="size-3.5 text-text-muted"
                        aria-hidden="true"
                      />
                      <span>{responsibilityText(activity)}</span>
                    </span>
                    {activity.location ? (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin
                          className="size-3.5 text-text-muted"
                          aria-hidden="true"
                        />
                        <span>{activity.location}</span>
                      </span>
                    ) : null}
                    {activity.goalTitle ? (
                      <span>Goal: {activity.goalTitle}</span>
                    ) : null}
                    {activity.projectName ? (
                      <span>Project: {activity.projectName}</span>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-2">
                    <AppButton
                      type="button"
                      size="sm"
                      variant="ghost"
                      leftIcon={<CalendarClock />}
                      onClick={() => {
                        setRescheduleTarget(activity);
                        setNewDate(activity.activityDate);
                      }}
                    >
                      Reschedule
                    </AppButton>
                    <AppButton
                      type="button"
                      size="sm"
                      variant="outline"
                      loading={busyId === activity.id}
                      leftIcon={<CheckCircle2 />}
                      onClick={() => handleComplete(activity)}
                    >
                      {isCompleted ? "Reopen" : "Complete"}
                    </AppButton>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Modal
        open={Boolean(rescheduleTarget)}
        onOpenChange={(open) => {
          if (!open) setRescheduleTarget(null);
        }}
        title={
          rescheduleTarget
            ? `Reschedule "${rescheduleTarget.title}"`
            : "Reschedule activity"
        }
        description="Updates the scheduled date. Shared event changes are recorded in your workspace collaboration history."
        size="sm"
        loading={rescheduling}
        footer={
          <div className="flex w-full justify-end gap-2">
            <AppButton
              type="button"
              variant="outline"
              disabled={rescheduling}
              onClick={() => setRescheduleTarget(null)}
            >
              Cancel
            </AppButton>
            <AppButton
              type="submit"
              form="reschedule-activity-form"
              loading={rescheduling}
            >
              Save date
            </AppButton>
          </div>
        }
      >
        <form
          id="reschedule-activity-form"
          onSubmit={handleRescheduleSubmit}
          className="space-y-4"
        >
          <DatePicker
            label="New date"
            value={newDate}
            onChange={(e) => setNewDate(e.target.value)}
          />
        </form>
      </Modal>
    </div>
  );
}
