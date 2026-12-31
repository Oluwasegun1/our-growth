import type { GoalPreview, WeekDaySummary } from "@/types/domain";
import type { ReviewSectionData } from "@/components/growth/review-section";

/**
 * Dev-only design system showcase fixtures.
 * Never imported by production application routes.
 */

export const SHOWCASE_WEEK_STRIP: readonly WeekDaySummary[] = [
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

export const SHOWCASE_GOAL: GoalPreview = {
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
};

export const SHOWCASE_WEEKLY_REVIEW: ReviewSectionData = {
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
