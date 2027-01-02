"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Plus,
  Repeat,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { AppButton } from "@/components/ui/app-button";
import { AvatarGroup, type AvatarGroupItem } from "@/components/ui/avatar-group";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { DatePicker } from "@/components/forms/date-picker";
import { CommitmentRow } from "@/components/shared/commitment-row";
import { EmptyState } from "@/components/shared/empty-state";
import { SectionHeader } from "@/components/shared/section-header";
import { VisibilityControl } from "@/components/shared/visibility-control";
import { updateCommitmentStatusAction } from "@/features/dashboard/actions";
import {
  updateActivityStatusOrDateAction,
  updateRecordVisibilityAction,
} from "@/features/people/actions";
import {
  ACTIVITY_TYPE_OPTIONS,
  labelFor,
} from "@/features/quick-actions/config/options";
import {
  addDaysIso,
  daysInUtcMonth,
  encodeCommitmentInstanceId,
  getUtcDayOfWeek,
  matchRecurrenceOnDate,
  parseIsoParts,
  resolveCommitmentStatusForOccurrence,
} from "@/lib/recurrence";
import { cn } from "@/lib/utils";
import type { Json } from "@/types/database";
import type {
  CommitmentPreview,
  CommitmentStatus,
  GoalDomain,
  VisibilityScope,
} from "@/types/domain";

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
  recurrence?: Json;
  goalTitle: string | null;
  projectName: string | null;
}

export interface CalendarCommitmentRecordView {
  id: string;
  title: string;
  description: string | null;
  domain: GoalDomain;
  scheduledDate: string;
  scheduledTime: string | null;
  status: string;
  visibility: VisibilityScope;
  createdBy: string;
  responsibleMode: string;
  responsibleUserId: string | null;
  recurrence: Json;
  goalTitle: string | null;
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
  todayIso: string;
  members: CalendarMemberView[];
  activities: CalendarActivityItemView[];
  commitments?: CalendarCommitmentRecordView[];
}

type CalendarViewMode = "month" | "week" | "agenda";

interface ExpandedActivityOccurrence {
  instanceKey: string;
  occurrenceDate: string;
  scheduleLabel?: string;
  activity: CalendarActivityItemView;
}

const WEEKDAY_HEADERS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

function getMondayIso(iso: string): string {
  const dow = getUtcDayOfWeek(iso); // 0=Sun..6=Sat
  const offset = (dow + 6) % 7; // Mon=0..Sun=6
  return addDaysIso(iso, -offset);
}

function formatMonthTitle(year: number, month1Based: number): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    month: "long",
    year: "numeric",
  }).format(new Date(Date.UTC(year, month1Based - 1, 1)));
}

function formatFullDateHeading(iso: string): string {
  const [y, m, d] = parseIsoParts(iso);
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

function formatShortDayLabel(iso: string): string {
  const [y, m, d] = parseIsoParts(iso);
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

function buildMonthGridDates(year: number, month1Based: number): string[] {
  const firstOfMonth = `${String(year).padStart(4, "0")}-${String(month1Based).padStart(2, "0")}-01`;
  const gridStart = getMondayIso(firstOfMonth);
  const totalDaysInMonth = daysInUtcMonth(year, month1Based);
  const lastOfMonth = `${String(year).padStart(4, "0")}-${String(month1Based).padStart(2, "0")}-${String(totalDaysInMonth).padStart(2, "0")}`;
  const lastDowMon0 = (getUtcDayOfWeek(lastOfMonth) + 6) % 7;
  const gridEnd = addDaysIso(lastOfMonth, 6 - lastDowMon0);

  const dates: string[] = [];
  let cursor = gridStart;
  while (cursor <= gridEnd && dates.length < 42) {
    dates.push(cursor);
    cursor = addDaysIso(cursor, 1);
  }
  return dates;
}

export function CalendarActivitiesClient({
  currentUserId,
  todayIso,
  members,
  activities,
  commitments = [],
}: CalendarActivitiesClientProps) {
  const router = useRouter();
  const [viewMode, setViewMode] = React.useState<CalendarViewMode>("month");
  const [scopeFilter, setScopeFilter] = React.useState<
    "all" | "shared" | "personal"
  >("all");
  const [selectedDateIso, setSelectedDateIso] = React.useState(todayIso);

  const [initYear, initMonth] = parseIsoParts(todayIso);
  const [visibleMonth, setVisibleMonth] = React.useState<{
    year: number;
    month: number;
  }>({
    year: initYear,
    month: initMonth,
  });

  const [busyActivityId, setBusyActivityId] = React.useState<string | null>(
    null,
  );
  const [busyCommitmentKey, setBusyCommitmentKey] = React.useState<
    string | null
  >(null);
  const [rescheduleTarget, setRescheduleTarget] =
    React.useState<CalendarActivityItemView | null>(null);
  const [newDate, setNewDate] = React.useState("");
  const [rescheduling, setRescheduling] = React.useState(false);

  const memberById = React.useMemo(
    () => new Map(members.map((m) => [m.userId, m])),
    [members],
  );
  const partner = React.useMemo(
    () => members.find((m) => !m.isCurrentUser) ?? null,
    [members],
  );

  const scopedActivities = React.useMemo(
    () =>
      activities.filter((a) => {
        if (scopeFilter === "shared") return a.visibility === "shared";
        if (scopeFilter === "personal") return a.visibility !== "shared";
        return true;
      }),
    [activities, scopeFilter],
  );

  const scopedCommitments = React.useMemo(
    () =>
      commitments.filter((c) => {
        if (scopeFilter === "shared") return c.visibility === "shared";
        if (scopeFilter === "personal") return c.visibility !== "shared";
        return true;
      }),
    [commitments, scopeFilter],
  );

  const expandCommitmentsForDate = React.useCallback(
    (dateIso: string): CommitmentPreview[] => {
      const list: CommitmentPreview[] = [];
      for (const c of scopedCommitments) {
        const match = matchRecurrenceOnDate(
          c.scheduledDate,
          c.recurrence,
          dateIso,
        );
        if (!match) continue;

        const status = resolveCommitmentStatusForOccurrence(
          c.status,
          c.scheduledDate,
          c.recurrence,
          match.occurrenceKey,
        );

        const assignee = c.responsibleUserId
          ? memberById.get(c.responsibleUserId)
          : memberById.get(c.createdBy);
        const isShared = c.visibility === "shared";
        const responsibilityLabel = isShared
          ? c.responsibleMode === "shared"
            ? partner
              ? `You & ${partner.displayName}`
              : "Shared"
            : c.responsibleUserId === currentUserId
              ? "Assigned to you"
              : (assignee?.displayName ?? "Shared")
          : "Just you";

        list.push({
          id: encodeCommitmentInstanceId(c.id, dateIso),
          title: c.title,
          domain: c.domain,
          timeLabel: c.scheduledTime ? c.scheduledTime.slice(0, 5) : undefined,
          scheduleLabel: match.scheduleLabel || undefined,
          status,
          visibility: c.visibility,
          ownerInitials: assignee?.initials ?? "OG",
          responsibilityLabel,
          isShared,
          linkedGoalTitle: c.goalTitle ?? undefined,
          note: c.description ?? undefined,
        });
      }
      return list;
    },
    [scopedCommitments, memberById, partner, currentUserId],
  );

  const expandActivitiesForDate = React.useCallback(
    (dateIso: string): ExpandedActivityOccurrence[] => {
      const list: ExpandedActivityOccurrence[] = [];
      for (const a of scopedActivities) {
        const match = matchRecurrenceOnDate(
          a.activityDate,
          a.recurrence ?? { type: "once" },
          dateIso,
        );
        if (!match) continue;
        list.push({
          instanceKey: `${a.id}::${dateIso}`,
          occurrenceDate: dateIso,
          scheduleLabel: match.scheduleLabel || undefined,
          activity: a,
        });
      }
      return list;
    },
    [scopedActivities],
  );

  const monthDates = React.useMemo(
    () => buildMonthGridDates(visibleMonth.year, visibleMonth.month),
    [visibleMonth.year, visibleMonth.month],
  );

  const weekStartIso = React.useMemo(
    () => getMondayIso(selectedDateIso),
    [selectedDateIso],
  );
  const weekDates = React.useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDaysIso(weekStartIso, i)),
    [weekStartIso],
  );

  const selectedDayCommitments = React.useMemo(
    () => expandCommitmentsForDate(selectedDateIso),
    [expandCommitmentsForDate, selectedDateIso],
  );

  const selectedDayActivities = React.useMemo(
    () => expandActivitiesForDate(selectedDateIso),
    [expandActivitiesForDate, selectedDateIso],
  );

  // Upcoming 14-day agenda starting from todayIso
  const agendaDays = React.useMemo(() => {
    const days: {
      dateIso: string;
      commitments: CommitmentPreview[];
      activities: ExpandedActivityOccurrence[];
    }[] = [];
    for (let offset = 0; offset < 14; offset += 1) {
      const dateIso = addDaysIso(todayIso, offset);
      const dayCommitments = expandCommitmentsForDate(dateIso);
      const dayActivities = expandActivitiesForDate(dateIso);
      if (dayCommitments.length > 0 || dayActivities.length > 0) {
        days.push({
          dateIso,
          commitments: dayCommitments,
          activities: dayActivities,
        });
      }
    }
    return days;
  }, [todayIso, expandCommitmentsForDate, expandActivitiesForDate]);

  function shiftMonth(delta: number) {
    setVisibleMonth((prev) => {
      const total = prev.year * 12 + (prev.month - 1) + delta;
      const nextYear = Math.floor(total / 12);
      const nextMonth = (((total % 12) + 12) % 12) + 1;
      const nextFirst = `${String(nextYear).padStart(4, "0")}-${String(nextMonth).padStart(2, "0")}-01`;
      setSelectedDateIso(
        nextYear === initYear && nextMonth === initMonth ? todayIso : nextFirst,
      );
      return { year: nextYear, month: nextMonth };
    });
  }

  function shiftWeek(deltaWeeks: number) {
    const nextDate = addDaysIso(selectedDateIso, deltaWeeks * 7);
    const [ny, nm] = parseIsoParts(nextDate);
    setSelectedDateIso(nextDate);
    setVisibleMonth({ year: ny, month: nm });
  }

  function jumpToToday() {
    const [ty, tm] = parseIsoParts(todayIso);
    setSelectedDateIso(todayIso);
    setVisibleMonth({ year: ty, month: tm });
  }

  async function handleCommitmentStatusChange(
    instanceId: string,
    nextStatus: CommitmentStatus,
  ) {
    setBusyCommitmentKey(instanceId);
    const res = await updateCommitmentStatusAction(instanceId, nextStatus);
    setBusyCommitmentKey(null);

    if (!res.ok) {
      toast.error(res.error ?? "Could not update commitment.");
      return;
    }
    router.refresh();
  }

  async function handleCommitmentToggle(
    item: CommitmentPreview,
  ) {
    const nextStatus: CommitmentStatus =
      item.status === "completed" ? "pending" : "completed";
    await handleCommitmentStatusChange(item.id, nextStatus);
  }

  async function handleCompleteActivity(activity: CalendarActivityItemView) {
    setBusyActivityId(activity.id);
    const nextStatus =
      activity.status === "completed" ? "planned" : "completed";
    const res = await updateActivityStatusOrDateAction({
      activityId: activity.id,
      status: nextStatus,
    });
    setBusyActivityId(null);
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

  function renderActivityCard(item: ExpandedActivityOccurrence) {
    const { activity, occurrenceDate, scheduleLabel } = item;
    const isShared = activity.visibility === "shared";
    const isCompleted = activity.status === "completed";
    const isCreator = activity.createdBy === currentUserId;
    const avatars = buildAvatars(activity);

    return (
      <Card
        key={item.instanceKey}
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
              {scheduleLabel ? (
                <Badge variant="outline" className="gap-1">
                  <Repeat className="size-3" aria-hidden="true" />
                  <span>{scheduleLabel}</span>
                </Badge>
              ) : null}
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
                onChange={(next) => handleVisibilityChange(activity.id, next)}
              />
            </div>
          </div>

          <div>
            <h4
              className={cn(
                "font-serif text-base font-medium text-text-primary",
                isCompleted && "line-through text-text-secondary",
              )}
            >
              {activity.title}
            </h4>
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
                <span>{occurrenceDate}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Clock
                  className="size-3.5 text-text-muted"
                  aria-hidden="true"
                />
                <span>
                  {activity.startTime.slice(0, 5)}
                  {activity.endTime ? ` – ${activity.endTime.slice(0, 5)}` : ""}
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
                loading={busyActivityId === activity.id}
                leftIcon={<CheckCircle2 />}
                onClick={() => handleCompleteActivity(activity)}
              >
                {isCompleted ? "Reopen" : "Complete"}
              </AppButton>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Controls bar: View switcher (Month / Week / Agenda) + Scope filter (All / Shared / Personal) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Calendar view mode"
          className="inline-flex rounded-lg border border-border bg-surface-subtle p-1"
        >
          {(
            [
              { key: "month", label: "Month" },
              { key: "week", label: "Week" },
              { key: "agenda", label: "14-day agenda" },
            ] as const
          ).map((tab) => {
            const active = viewMode === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setViewMode(tab.key)}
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

        <div
          role="tablist"
          aria-label="Filter calendar by visibility"
          className="inline-flex rounded-lg border border-border bg-surface-subtle p-1"
        >
          {(
            [
              { key: "all", label: "All" },
              { key: "shared", label: "Shared" },
              { key: "personal", label: "Personal" },
            ] as const
          ).map((tab) => {
            const active = scopeFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setScopeFilter(tab.key)}
                className={cn(
                  "min-h-9 rounded-md px-3 text-xs font-medium transition-colors cursor-pointer",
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
      </div>

      {/* Month grid view */}
      {viewMode === "month" ? (
        <Card>
          <CardContent className="space-y-4 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif text-lg font-medium text-text-primary">
                {formatMonthTitle(visibleMonth.year, visibleMonth.month)}
              </h2>
              <div className="flex items-center gap-1.5">
                <AppButton
                  type="button"
                  size="sm"
                  variant="outline"
                  aria-label="Previous month"
                  onClick={() => shiftMonth(-1)}
                >
                  <ChevronLeft className="size-4" aria-hidden="true" />
                </AppButton>
                <AppButton
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={jumpToToday}
                >
                  Today
                </AppButton>
                <AppButton
                  type="button"
                  size="sm"
                  variant="outline"
                  aria-label="Next month"
                  onClick={() => shiftMonth(1)}
                >
                  <ChevronRight className="size-4" aria-hidden="true" />
                </AppButton>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-text-muted">
              {WEEKDAY_HEADERS.map((day) => (
                <div key={day} className="py-1.5">
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {monthDates.map((dateIso) => {
                const [, m, d] = parseIsoParts(dateIso);
                const inCurrentMonth = m === visibleMonth.month;
                const isToday = dateIso === todayIso;
                const isSelected = dateIso === selectedDateIso;
                const dayCommitments = expandCommitmentsForDate(dateIso);
                const dayActivities = expandActivitiesForDate(dateIso);
                const totalCount =
                  dayCommitments.length + dayActivities.length;
                const completedCommitments = dayCommitments.filter(
                  (c) => c.status === "completed",
                ).length;

                const previewLabels = [
                  ...dayActivities.map((a) => ({
                    key: a.instanceKey,
                    title: a.activity.title,
                    done: a.activity.status === "completed",
                    tone: "accent" as const,
                  })),
                  ...dayCommitments.map((c) => ({
                    key: c.id,
                    title: c.title,
                    done: c.status === "completed",
                    tone: "primary" as const,
                  })),
                ];

                return (
                  <button
                    key={dateIso}
                    type="button"
                    onClick={() => {
                      setSelectedDateIso(dateIso);
                      if (!inCurrentMonth) {
                        const [cy, cm] = parseIsoParts(dateIso);
                        setVisibleMonth({ year: cy, month: cm });
                      }
                    }}
                    aria-label={`${formatFullDateHeading(dateIso)}, ${dayCommitments.length} commitments, ${dayActivities.length} activities`}
                    aria-pressed={isSelected}
                    className={cn(
                      "flex min-h-16 sm:min-h-24 flex-col items-stretch rounded-lg border p-1.5 sm:p-2 text-left transition-colors duration-[150ms] focus-visible:outline-2 focus-visible:outline-ring cursor-pointer",
                      isSelected
                        ? "border-primary bg-primary-subtle/40"
                        : inCurrentMonth
                          ? "border-border/80 bg-surface hover:border-border-strong"
                          : "border-border/40 bg-surface-subtle/35 text-text-muted hover:border-border",
                    )}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={cn(
                          "inline-flex size-6 items-center justify-center rounded-full text-xs font-medium tabular-nums",
                          isToday
                            ? "bg-primary text-primary-foreground"
                            : inCurrentMonth
                              ? "text-text-primary"
                              : "text-text-muted",
                        )}
                      >
                        {d}
                      </span>

                      {totalCount > 0 ? (
                        <span className="text-[10px] font-medium tabular-nums text-text-secondary sm:hidden">
                          {totalCount}
                        </span>
                      ) : null}
                    </div>

                    {/* Desktop compact item chips */}
                    <div className="mt-1 hidden space-y-1 sm:block">
                      {previewLabels.slice(0, 2).map((p) => (
                        <div
                          key={p.key}
                          className={cn(
                            "truncate rounded px-1.5 py-0.5 text-[11px] leading-tight",
                            p.done
                              ? "bg-success-subtle text-success line-through"
                              : p.tone === "accent"
                                ? "bg-accent-subtle text-accent"
                                : "bg-primary-subtle/75 text-primary",
                          )}
                        >
                          {p.title}
                        </div>
                      ))}
                      {previewLabels.length > 2 ? (
                        <div className="px-1 text-[10px] font-medium text-text-muted">
                          +{previewLabels.length - 2} more
                        </div>
                      ) : null}
                    </div>

                    {/* Mobile dot indicator */}
                    {totalCount > 0 ? (
                      <div className="mt-auto flex items-center gap-1 pt-1 sm:hidden">
                        {dayCommitments.length > 0 ? (
                          <span
                            className={cn(
                              "size-1.5 rounded-full",
                              completedCommitments === dayCommitments.length
                                ? "bg-success"
                                : "bg-primary",
                            )}
                          />
                        ) : null}
                        {dayActivities.length > 0 ? (
                          <span className="size-1.5 rounded-full bg-accent" />
                        ) : null}
                      </div>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      ) : null}

      {/* Week strip view */}
      {viewMode === "week" ? (
        <Card>
          <CardContent className="space-y-4 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif text-lg font-medium text-text-primary">
                Week of {formatShortDayLabel(weekDates[0])} –{" "}
                {formatShortDayLabel(weekDates[6])}
              </h2>
              <div className="flex items-center gap-1.5">
                <AppButton
                  type="button"
                  size="sm"
                  variant="outline"
                  aria-label="Previous week"
                  onClick={() => shiftWeek(-1)}
                >
                  <ChevronLeft className="size-4" aria-hidden="true" />
                </AppButton>
                <AppButton
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={jumpToToday}
                >
                  This week
                </AppButton>
                <AppButton
                  type="button"
                  size="sm"
                  variant="outline"
                  aria-label="Next week"
                  onClick={() => shiftWeek(1)}
                >
                  <ChevronRight className="size-4" aria-hidden="true" />
                </AppButton>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-2">
              {weekDates.map((dateIso, idx) => {
                const [, , d] = parseIsoParts(dateIso);
                const isToday = dateIso === todayIso;
                const isSelected = dateIso === selectedDateIso;
                const dayCommitments = expandCommitmentsForDate(dateIso);
                const dayActivities = expandActivitiesForDate(dateIso);
                const completedCount = dayCommitments.filter(
                  (c) => c.status === "completed",
                ).length;

                return (
                  <button
                    key={dateIso}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedDateIso(dateIso)}
                    className={cn(
                      "flex flex-col items-center gap-1 rounded-lg border p-2.5 text-center transition-colors cursor-pointer",
                      isSelected
                        ? "border-primary bg-primary-subtle/45"
                        : "border-border bg-surface hover:border-border-strong",
                    )}
                  >
                    <span className="text-[11px] font-medium text-text-secondary">
                      {WEEKDAY_HEADERS[idx]}
                    </span>
                    <span
                      className={cn(
                        "inline-flex size-7 items-center justify-center rounded-full text-sm font-semibold tabular-nums",
                        isToday
                          ? "bg-primary text-primary-foreground"
                          : "text-text-primary",
                      )}
                    >
                      {d}
                    </span>
                    <span className="text-[11px] tabular-nums text-text-muted">
                      {dayCommitments.length > 0
                        ? `${completedCount}/${dayCommitments.length} tasks`
                        : dayActivities.length > 0
                          ? `${dayActivities.length} event${dayActivities.length === 1 ? "" : "s"}`
                          : "—"}
                    </span>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      ) : null}

      {/* Selected date details for Month & Week views */}
      {viewMode !== "agenda" ? (
        <section
          aria-labelledby="selected-day-heading"
          className="space-y-4"
        >
          <SectionHeader
            id="selected-day-heading"
            title={
              selectedDateIso === todayIso
                ? `Today · ${formatFullDateHeading(selectedDateIso)}`
                : formatFullDateHeading(selectedDateIso)
            }
            description="Check off daily, weekly, or monthly commitments for this specific date, or manage scheduled activities."
            badge={
              <Badge variant="outline">
                {selectedDayCommitments.length + selectedDayActivities.length}{" "}
                scheduled
              </Badge>
            }
          />

          {selectedDayCommitments.length === 0 &&
          selectedDayActivities.length === 0 ? (
            <EmptyState
              size="sm"
              icon={<CalendarDays />}
              title="Nothing scheduled on this date"
              description="Add a daily, weekly, or monthly commitment or schedule an activity."
              action={
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <AppButton
                    asChild
                    size="sm"
                    variant="outline"
                    leftIcon={<Plus />}
                  >
                    <Link href="/new/commitment">Add commitment</Link>
                  </AppButton>
                  <AppButton
                    asChild
                    size="sm"
                    variant="outline"
                    leftIcon={<CalendarDays />}
                  >
                    <Link href="/new/activity">Schedule activity</Link>
                  </AppButton>
                </div>
              }
            />
          ) : (
            <div className="space-y-5">
              {selectedDayCommitments.length > 0 ? (
                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                    Commitments &amp; tasks ({selectedDayCommitments.length})
                  </h3>
                  <div className="space-y-2">
                    {selectedDayCommitments.map((item) => (
                      <CommitmentRow
                        key={item.id}
                        commitment={item}
                        loading={busyCommitmentKey === item.id}
                        onToggle={() => handleCommitmentToggle(item)}
                        onStatusChange={handleCommitmentStatusChange}
                      />
                    ))}
                  </div>
                </div>
              ) : null}

              {selectedDayActivities.length > 0 ? (
                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                    Scheduled activities ({selectedDayActivities.length})
                  </h3>
                  <div className="space-y-3">
                    {selectedDayActivities.map((act) =>
                      renderActivityCard(act),
                    )}
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </section>
      ) : (
        /* 14-day Agenda view */
        <div className="space-y-6">
          {agendaDays.length === 0 ? (
            <EmptyState
              size="sm"
              icon={<CalendarDays />}
              title="Nothing scheduled in the next 14 days"
              description="Switch to Month view to inspect other months, or add a recurring commitment."
            />
          ) : (
            agendaDays.map((day) => (
              <section key={day.dateIso} className="space-y-3">
                <div className="flex items-center justify-between border-b border-border pb-1.5">
                  <h3 className="font-serif text-base font-medium text-text-primary">
                    {day.dateIso === todayIso
                      ? `Today · ${formatFullDateHeading(day.dateIso)}`
                      : formatFullDateHeading(day.dateIso)}
                  </h3>
                  <span className="text-xs tabular-nums text-text-muted">
                    {day.commitments.length + day.activities.length} items
                  </span>
                </div>

                {day.commitments.length > 0 ? (
                  <div className="space-y-2">
                    {day.commitments.map((item) => (
                      <CommitmentRow
                        key={item.id}
                        commitment={item}
                        loading={busyCommitmentKey === item.id}
                        onToggle={() => handleCommitmentToggle(item)}
                        onStatusChange={handleCommitmentStatusChange}
                      />
                    ))}
                  </div>
                ) : null}

                {day.activities.length > 0 ? (
                  <div className="space-y-3">
                    {day.activities.map((act) => renderActivityCard(act))}
                  </div>
                ) : null}
              </section>
            ))
          )}
        </div>
      )}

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
            onValueChange={setNewDate}
          />
        </form>
      </Modal>
    </div>
  );
}
