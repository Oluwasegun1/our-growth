import { getWorkspaceSessionContext } from "@/features/auth/queries";
import {
  computeGoalProgress,
  formatGoalTargetLabel,
} from "@/features/goals/progress";
import {
  encodeCommitmentInstanceId,
  matchRecurrenceOnDate,
  resolveCommitmentStatusForOccurrence,
} from "@/lib/recurrence";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type {
  CommitmentPreview,
  GoalDomain,
  GoalPreview,
  HealthState,
  ItemStatus,
  UpcomingActivityPreview,
  VisibilityScope,
  WeekDaySummary,
  WeeklyOverviewPoint,
} from "@/types/domain";
import {
  ACTIVITY_TYPE_OPTIONS,
  CATEGORY_OPTIONS,
  labelFor,
} from "@/features/quick-actions/config/options";

export interface LiveReflectionItem {
  id: string;
  title: string | null;
  content: string;
  category: string;
  reflectionDate: string;
  authorName: string;
  visibility: VisibilityScope;
}

export interface DashboardLiveData {
  isAuthenticated: boolean;
  hasWorkspace: boolean;
  partnerName: string | null;
  canInvitePartner: boolean;
  timezone: string;
  dateLabel: string;
  todayIso: string;
  weekRangeLabel: string;
  greeting: string;
  weekStrip: WeekDaySummary[];
  todayCommitments: CommitmentPreview[];
  latestFocus: LiveReflectionItem | null;
  activeGoals: GoalPreview[];
  upcomingActivities: UpcomingActivityPreview[];
  weeklyOverview: WeeklyOverviewPoint[];
  totalWeekCommitments: number;
  weekReflections: LiveReflectionItem[];
}

function mapDomain(category: string): GoalDomain {
  switch (category) {
    case "spiritual":
      return "Spiritual";
    case "academic":
      return "Academic";
    case "reading_learning":
      return "Reading";
    case "relationship":
      return "Relationship";
    case "career":
      return "Career";
    default:
      return "Habits";
  }
}

function mapActivityDomain(activityType: string): GoalDomain {
  switch (activityType) {
    case "bible_study":
    case "prayer_meeting":
      return "Spiritual";
    case "study_session":
    case "university_application":
      return "Academic";
    case "book_discussion":
      return "Reading";
    case "relationship_meeting":
    case "wedding_planning":
      return "Relationship";
    default:
      return "Habits";
  }
}

function getTodayIsoInTimezone(timeZone: string, nowMs: number): string {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(new Date(nowMs));
    const y = parts.find((p) => p.type === "year")?.value;
    const m = parts.find((p) => p.type === "month")?.value;
    const d = parts.find((p) => p.type === "day")?.value;
    if (y && m && d) return `${y}-${m}-${d}`;
  } catch {
    // Fallback to UTC
  }
  return new Date(nowMs).toISOString().slice(0, 10);
}

function getHourInTimezone(timeZone: string, nowMs: number): number {
  try {
    const hourStr = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hour: "numeric",
      hour12: false,
    }).format(new Date(nowMs));
    const h = Number(hourStr);
    if (Number.isFinite(h)) return h;
  } catch {
    // Fallback
  }
  return new Date(nowMs).getUTCHours();
}

function addDaysToIso(iso: string, delta: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + delta));
  return dt.toISOString().slice(0, 10);
}

function formatLongDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

function formatShortDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

function formatMonthDay(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

function getMondayIso(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0=Sun..6=Sat
  const offset = (dow + 6) % 7; // Mon=0..Sun=6
  return addDaysToIso(iso, -offset);
}

const WEEKDAY_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export async function getDashboardLiveData(): Promise<DashboardLiveData> {
  const ctx = await getWorkspaceSessionContext();
  const timezone = ctx.profile?.timezone || "Africa/Lagos";
  const nowMs = ctx.fetchedAtMs || Date.now();
  const todayIso = getTodayIsoInTimezone(timezone, nowMs);
  const tomorrowIso = addDaysToIso(todayIso, 1);
  const mondayIso = getMondayIso(todayIso);
  const sundayIso = addDaysToIso(mondayIso, 6);
  const weekRangeLabel = `Week of ${formatMonthDay(mondayIso)} – ${formatMonthDay(sundayIso)}`;

  const hour = getHourInTimezone(timezone, nowMs);
  const timeGreeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const partnerNames = ctx.members.map((m) => m.displayName).filter(Boolean);
  const displayGreeting =
    partnerNames.length >= 2
      ? `${timeGreeting}, ${partnerNames[0]} & ${partnerNames[1]}`
      : partnerNames.length === 1
        ? `${timeGreeting}, ${partnerNames[0]}`
        : ctx.profile?.display_name
          ? `${timeGreeting}, ${ctx.profile.display_name}`
          : timeGreeting;

  const emptyWeekStrip: WeekDaySummary[] = WEEKDAY_SHORT.map((dayLabel, i) => {
    const isoDate = addDaysToIso(mondayIso, i);
    return {
      dayLabel,
      dateNumber: Number(isoDate.slice(8, 10)),
      isoDate,
      isToday: isoDate === todayIso,
      plannedCount: 0,
      completedCount: 0,
      hasSharedReflection: false,
    };
  });

  const emptyOverview: WeeklyOverviewPoint[] = WEEKDAY_SHORT.map((day) => ({
    day,
    planned: 0,
    completed: 0,
  }));

  if (!ctx.isAuthenticated || !ctx.workspace) {
    return {
      isAuthenticated: ctx.isAuthenticated,
      hasWorkspace: false,
      partnerName: null,
      canInvitePartner: false,
      timezone,
      dateLabel: formatLongDate(todayIso),
      todayIso,
      weekRangeLabel,
      greeting: displayGreeting,
      weekStrip: emptyWeekStrip,
      todayCommitments: [],
      latestFocus: null,
      activeGoals: [],
      upcomingActivities: [],
      weeklyOverview: emptyOverview,
      totalWeekCommitments: 0,
      weekReflections: [],
    };
  }

  const supabase = await createServerSupabaseClient();
  const memberById = new Map(ctx.members.map((m) => [m.userId, m]));

  const [commitmentsRes, goalsRes, activitiesRes, reflectionsRes] =
    await Promise.all([
      supabase
        .from("commitments")
        .select("*")
        .eq("workspace_id", ctx.workspace.id)
        .lte("scheduled_date", sundayIso)
        .or(`scheduled_date.gte.${mondayIso},recurrence->>type.neq.once`)
        .order("scheduled_time", { ascending: true, nullsFirst: false })
        .order("created_at", { ascending: true }),
      supabase
        .from("goals")
        .select("*")
        .eq("workspace_id", ctx.workspace.id)
        .in("status", ["not_started", "in_progress"])
        .order("created_at", { ascending: false })
        .limit(20),
      supabase
        .from("activities")
        .select("*")
        .eq("workspace_id", ctx.workspace.id)
        .neq("status", "cancelled")
        .or(`activity_date.gte.${todayIso},recurrence->>type.neq.once`)
        .order("activity_date", { ascending: true })
        .order("start_time", { ascending: true })
        .limit(40),
      supabase
        .from("reflections")
        .select("*")
        .eq("workspace_id", ctx.workspace.id)
        .gte("reflection_date", mondayIso)
        .lte("reflection_date", sundayIso)
        .order("reflection_date", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(10),
    ]);

  const rawCommitments = commitmentsRes.data ?? [];
  const activeGoalRows = goalsRes.data ?? [];
  const activityRows = activitiesRes.data ?? [];
  const reflectionRows = reflectionsRes.data ?? [];

  // Personal items belong to their creator; shared items assigned solely to the other partner stay in shared views rather than cluttering this user's personal checklist
  const relevantCommitments = rawCommitments.filter((c) => {
    if (
      c.visibility === "shared" &&
      c.responsible_mode === "user" &&
      c.responsible_user_id &&
      c.responsible_user_id !== ctx.userId
    ) {
      return false;
    }
    return true;
  });

  // Map goal IDs -> titles for commitment / activity links
  const goalTitleById = new Map<string, string>(
    activeGoalRows.map((g) => [g.id, g.title]),
  );

  // Build week strip and weekly overview from real commitments (including recurring & period spans) & reflections
  const weekStrip: WeekDaySummary[] = WEEKDAY_SHORT.map((dayLabel, i) => {
    const isoDate = addDaysToIso(mondayIso, i);
    let plannedCount = 0;
    let completedCount = 0;

    for (const c of relevantCommitments) {
      const match = matchRecurrenceOnDate(
        c.scheduled_date,
        c.recurrence,
        isoDate,
      );
      if (!match) continue;

      if (match.isPeriodSpan) {
        // Count week/month span tasks once in the week strip (on Today when active this week, otherwise on period start)
        const todayInSpan =
          todayIso >= match.periodStartIso && todayIso <= match.periodEndIso;
        const representativeDay = todayInSpan ? todayIso : match.periodStartIso;
        if (isoDate !== representativeDay) continue;
      }

      plannedCount += 1;
      const occStatus = resolveCommitmentStatusForOccurrence(
        c.status,
        c.scheduled_date,
        c.recurrence,
        match.occurrenceKey,
      );
      if (occStatus === "completed") {
        completedCount += 1;
      }
    }

    const hasSharedReflection = reflectionRows.some(
      (r) => r.reflection_date === isoDate && r.visibility === "shared",
    );

    return {
      dayLabel,
      dateNumber: Number(isoDate.slice(8, 10)),
      isoDate,
      isToday: isoDate === todayIso,
      plannedCount,
      completedCount,
      hasSharedReflection,
    };
  });

  const weeklyOverview: WeeklyOverviewPoint[] = weekStrip.map((d) => ({
    day: d.dayLabel,
    planned: d.plannedCount,
    completed: d.completedCount,
  }));

  const totalWeekPlanned = weekStrip.reduce(
    (sum, d) => sum + d.plannedCount,
    0,
  );

  const todayCommitments: CommitmentPreview[] = relevantCommitments.flatMap(
    (c) => {
      const match = matchRecurrenceOnDate(
        c.scheduled_date,
        c.recurrence,
        todayIso,
      );
      if (!match) return [];

      const occStatus = resolveCommitmentStatusForOccurrence(
        c.status,
        c.scheduled_date,
        c.recurrence,
        match.occurrenceKey,
      );

      const assignee = c.responsible_user_id
        ? memberById.get(c.responsible_user_id)
        : memberById.get(c.created_by);
      const isShared = c.visibility === "shared";
      const responsibilityLabel = isShared
        ? c.responsible_mode === "shared"
          ? ctx.partner
            ? `You & ${ctx.partner.displayName}`
            : "Shared"
          : c.responsible_user_id === ctx.userId
            ? "Assigned to you"
            : (assignee?.displayName ?? "Shared")
        : "Just you";

      return [
        {
          id: encodeCommitmentInstanceId(c.id, todayIso),
          title: c.title,
          domain: mapDomain(c.category),
          timeLabel: c.scheduled_time
            ? c.scheduled_time.slice(0, 5)
            : undefined,
          scheduleLabel: match.scheduleLabel || undefined,
          status: occStatus,
          visibility: c.visibility as VisibilityScope,
          ownerInitials: assignee?.initials ?? "OG",
          responsibilityLabel,
          isShared,
          linkedGoalTitle: c.goal_id ? goalTitleById.get(c.goal_id) : undefined,
          note: c.description ?? undefined,
        },
      ];
    },
  );

  const activeGoals: GoalPreview[] = activeGoalRows.slice(0, 3).map((g) => {
    const currentValue = Number(g.current_value) || 0;
    const targetValue = g.target_value !== null ? Number(g.target_value) : null;
    const progress = computeGoalProgress({
      goalType: g.goal_type,
      currentValue,
      targetValue,
      status: g.status,
    });

    return {
      id: g.id,
      title: g.title,
      domain: mapDomain(g.category),
      summary:
        g.description ||
        g.desired_outcome ||
        labelFor(CATEGORY_OPTIONS, g.category),
      progress,
      status: g.status as ItemStatus,
      visibility: g.visibility as VisibilityScope,
      health: g.health as HealthState,
      ownerLabel:
        g.ownership === "shared"
          ? ctx.partner
            ? `Shared · You & ${ctx.partner.displayName}`
            : "Shared goal"
          : "Personal goal",
      targetLabel: formatGoalTargetLabel({
        goalType: g.goal_type,
        currentValue,
        targetValue,
        unit: g.unit,
        targetDateLabel: g.target_date
          ? `Target: ${formatMonthDay(g.target_date)}`
          : null,
      }),
    };
  });

  // Expand one-time upcoming activities + next occurrence of recurring activities in the coming 30 days
  const expandedUpcoming: {
    row: (typeof activityRows)[number];
    occurrenceDate: string;
  }[] = [];

  for (const a of activityRows) {
    if (a.status === "cancelled") continue;
    if (a.activity_date >= todayIso) {
      const directMatch = matchRecurrenceOnDate(
        a.activity_date,
        a.recurrence,
        a.activity_date,
      );
      if (directMatch) {
        expandedUpcoming.push({ row: a, occurrenceDate: a.activity_date });
        continue;
      }
    }
    for (let offset = 0; offset <= 31; offset += 1) {
      const candidateIso = addDaysToIso(todayIso, offset);
      if (matchRecurrenceOnDate(a.activity_date, a.recurrence, candidateIso)) {
        expandedUpcoming.push({ row: a, occurrenceDate: candidateIso });
        break;
      }
    }
  }

  expandedUpcoming.sort((x, y) => {
    if (x.occurrenceDate !== y.occurrenceDate) {
      return x.occurrenceDate.localeCompare(y.occurrenceDate);
    }
    return x.row.start_time.localeCompare(y.row.start_time);
  });

  const upcomingActivities: UpcomingActivityPreview[] = expandedUpcoming
    .slice(0, 5)
    .map(({ row: a, occurrenceDate }) => {
      const isShared = a.visibility === "shared";
      const assigneeName = a.responsible_user_id
        ? memberById.get(a.responsible_user_id)?.displayName
        : undefined;
      const responsibilityLabel =
        a.responsible_mode === "shared"
          ? ctx.partner
            ? `You & ${ctx.partner.displayName}`
            : "Both"
          : a.responsible_user_id === ctx.userId
            ? "You"
            : (assigneeName ?? "Personal");

      return {
        id: `${a.id}::${occurrenceDate}`,
        title: a.title,
        dateLabel:
          occurrenceDate === todayIso
            ? "Today"
            : occurrenceDate === tomorrowIso
              ? "Tomorrow"
              : formatShortDate(occurrenceDate),
        timeLabel: a.start_time.slice(0, 5),
        domain: mapActivityDomain(a.activity_type),
        visibility: a.visibility as VisibilityScope,
        responsibilityLabel,
        isShared,
        linkedGoalTitle: a.goal_id
          ? (goalTitleById.get(a.goal_id) ??
            labelFor(ACTIVITY_TYPE_OPTIONS, a.activity_type))
          : undefined,
      };
    });

  const weekReflections: LiveReflectionItem[] = reflectionRows.map((r) => ({
    id: r.id,
    title: r.title,
    content: r.content,
    category: r.category,
    reflectionDate: r.reflection_date,
    authorName: memberById.get(r.created_by)?.displayName ?? "Partner",
    visibility: r.visibility as VisibilityScope,
  }));

  const latestFocus =
    weekReflections.find((r) => r.reflectionDate === todayIso) ??
    weekReflections[0] ??
    null;

  return {
    isAuthenticated: true,
    hasWorkspace: true,
    partnerName: ctx.partner?.displayName ?? null,
    canInvitePartner:
      ctx.members.length < (ctx.workspace.max_members ?? 2),
    timezone,
    dateLabel: formatLongDate(todayIso),
    todayIso,
    weekRangeLabel,
    greeting: displayGreeting,
    weekStrip,
    todayCommitments,
    latestFocus,
    activeGoals,
    upcomingActivities,
    weeklyOverview,
    totalWeekCommitments: totalWeekPlanned,
    weekReflections,
  };
}
