import type {
  CommitmentPreview,
  GoalPreview,
  UpcomingActivityPreview,
  WeekDaySummary,
  WeeklyOverviewPoint,
} from "@/types/domain";
import type { ReviewSectionData } from "@/components/growth/review-section";

/**
 * TEMPORARY MOCK DATA — Design System Preview
 * Replaced by Supabase queries in upcoming milestones.
 */

export const MOCK_TODAYS_FOCUS = {
  dateLabel: "Wednesday, December 30",
  greeting: "Good afternoon, Ada & Tobi",
  intention:
    "Protect ninety unhurried minutes for Master's research reading before evening prayer, then trade notes over tea on chapter four of The Road to Character.",
  visibility: "shared" as const,
};

export const MOCK_WEEK_STRIP: readonly WeekDaySummary[] = [
  { dayLabel: "Mon", dateNumber: 28, plannedCount: 4, completedCount: 4 },
  { dayLabel: "Tue", dateNumber: 29, plannedCount: 4, completedCount: 3 },
  {
    dayLabel: "Wed",
    dateNumber: 30,
    isToday: true,
    plannedCount: 4,
    completedCount: 2,
  },
  { dayLabel: "Thu", dateNumber: 31, plannedCount: 3, completedCount: 0 },
  { dayLabel: "Fri", dateNumber: 1, plannedCount: 3, completedCount: 0 },
  { dayLabel: "Sat", dateNumber: 2, plannedCount: 2, completedCount: 0 },
  { dayLabel: "Sun", dateNumber: 3, plannedCount: 2, completedCount: 0 },
];

export const MOCK_COMMITMENTS: readonly CommitmentPreview[] = [
  {
    id: "comm-1",
    title: "Morning scripture reading & quiet reflection",
    domain: "Spiritual",
    timeLabel: "06:45",
    status: "completed",
    visibility: "shared",
    ownerInitials: "AT",
    linkedGoalTitle: "Rebuild unhurried weekday morning prayer rhythm",
    note: "Psalm 90 — writing down one sentence to carry through the day.",
  },
  {
    id: "comm-2",
    title: "Draft Master's statement of purpose — section two",
    domain: "Academic",
    timeLabel: "10:00",
    status: "completed",
    visibility: "shared",
    ownerInitials: "AD",
    linkedGoalTitle: "Complete Master's degree applications with calm preparation",
    note: "Clarify research motivation and two faculty interests.",
  },
  {
    id: "comm-3",
    title: "30 minutes of focused reading — The Road to Character",
    domain: "Reading",
    timeLabel: "18:30",
    status: "pending",
    visibility: "shared",
    ownerInitials: "TB",
    linkedGoalTitle: "Read and discuss six books together this year",
  },
  {
    id: "comm-4",
    title: "Personal journal check-in before sleep",
    domain: "Habits",
    timeLabel: "21:30",
    status: "unlogged",
    visibility: "counts_only",
    ownerInitials: "AD",
  },
];

export const MOCK_ACTIVE_GOALS: readonly GoalPreview[] = [
  {
    id: "goal-1",
    title: "Complete Master's degree applications with calm preparation",
    domain: "Academic",
    summary:
      "Finalize transcripts, statement of purpose, and two academic references ahead of the February deadline.",
    progress: 68,
    status: "in_progress",
    visibility: "shared",
    health: "on_track",
    ownerLabel: "Ada · Supported by Tobi",
    targetLabel: "Target: February 15",
    nextMilestone: "Complete second review of Statement of Purpose",
  },
  {
    id: "goal-2",
    title: "Read and discuss six books together this year",
    domain: "Reading",
    summary:
      "Alternate selections across biography, theology, and history with a Sunday evening reflection conversation.",
    progress: 50,
    status: "in_progress",
    visibility: "shared",
    health: "on_track",
    ownerLabel: "Shared goal",
    targetLabel: "3 of 6 books completed",
    nextMilestone: "Finish Chapters 4 & 5 before Sunday tea",
  },
  {
    id: "goal-3",
    title: "Rebuild unhurried weekday morning prayer rhythm",
    domain: "Spiritual",
    summary:
      "Keep twenty quiet minutes before checking messages so the morning begins with attentiveness rather than urgency.",
    status: "in_progress",
    visibility: "private",
    health: "at_risk",
    ownerLabel: "Private goal",
    targetLabel: "Ongoing weekly practice",
    nextMilestone: "Set phone to charge outside the bedroom tonight",
  },
];

export const MOCK_UPCOMING_ACTIVITIES: readonly UpcomingActivityPreview[] = [
  {
    id: "act-1",
    title: "Evening walk & mid-week check-in",
    dateLabel: "Today",
    timeLabel: "19:30",
    domain: "Relationship",
    visibility: "shared",
  },
  {
    id: "act-2",
    title: "Review Master's SOP draft together",
    dateLabel: "Tomorrow",
    timeLabel: "20:00",
    domain: "Academic",
    visibility: "shared",
    linkedGoalTitle: "Complete Master's degree applications",
  },
  {
    id: "act-3",
    title: "Sunday book reflection — Chapters 4 & 5",
    dateLabel: "Sun, Jan 3",
    timeLabel: "17:00",
    domain: "Reading",
    visibility: "shared",
    linkedGoalTitle: "Read and discuss six books together",
  },
];

export const MOCK_WEEKLY_OVERVIEW: readonly WeeklyOverviewPoint[] = [
  { day: "Mon", planned: 4, completed: 4 },
  { day: "Tue", planned: 4, completed: 3 },
  { day: "Wed", planned: 4, completed: 2 },
  { day: "Thu", planned: 4, completed: 3 },
  { day: "Fri", planned: 3, completed: 3 },
  { day: "Sat", planned: 3, completed: 3 },
  { day: "Sun", planned: 2, completed: 2 },
];

export const MOCK_WEEKLY_REVIEW: ReviewSectionData = {
  facts: [
    "Completed 20 of 24 planned commitments across spiritual, academic, and reading goals.",
    "Finished the first full draft of the Master's Statement of Purpose.",
    "Held two unhurried evening walks without phones.",
  ],
  reflection:
    "This week felt steadier once we stopped trying to pack reading into late evenings. The mornings we protected quiet prayer before checking messages set a noticeably calmer tone for everything else.",
  lessons: [
    "Thirty focused minutes right after dinner works far better for reading than waiting until 10pm.",
    "Keeping private habits on 'Counts only' gives gentle awareness without feeling watched.",
  ],
  nextPriorities: [
    "Send Statement of Purpose to academic mentor by Thursday.",
    "Read Chapters 4 and 5 of The Road to Character before Sunday evening.",
    "Keep phones out of the bedroom on weeknights.",
  ],
};
