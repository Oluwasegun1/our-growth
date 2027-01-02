export type VisibilityScope = "private" | "counts_only" | "shared";

export type ItemStatus =
  | "not_started"
  | "in_progress"
  | "paused"
  | "completed"
  | "cancelled"
  | "on_track"
  | "at_risk"
  | "active"
  | "planned"
  | "needs_attention";

export type HealthState = "on_track" | "at_risk";

export type CommitmentStatus =
  | "pending"
  | "partial"
  | "completed"
  | "skipped"
  | "rescheduled"
  | "unlogged";

export type GoalDomain =
  | "Spiritual"
  | "Academic"
  | "Reading"
  | "Relationship"
  | "Habits"
  | "Career";

export interface PartnerProfile {
  id: string;
  name: string;
  initials: string;
  roleLabel: string;
}

export interface GoalPreview {
  id: string;
  title: string;
  domain: GoalDomain;
  summary: string;
  /** Optional — only include when the goal is genuinely measurable. */
  progress?: number;
  status: ItemStatus;
  visibility: VisibilityScope;
  health: HealthState;
  ownerLabel: string;
  targetLabel: string;
  nextMilestone?: string;
}

export interface CommitmentPreview {
  id: string;
  title: string;
  domain: GoalDomain;
  timeLabel?: string;
  scheduleLabel?: string;
  status: CommitmentStatus;
  visibility: VisibilityScope;
  ownerInitials: string;
  responsibilityLabel?: string;
  isShared?: boolean;
  linkedGoalTitle?: string;
  note?: string;
}

export interface UpcomingActivityPreview {
  id: string;
  title: string;
  dateLabel: string;
  timeLabel: string;
  domain: GoalDomain;
  visibility: VisibilityScope;
  responsibilityLabel?: string;
  isShared?: boolean;
  linkedGoalTitle?: string;
}

export interface WeeklyOverviewPoint {
  day: string;
  completed: number;
  planned: number;
}

export interface WeekDaySummary {
  dayLabel: string;
  dateNumber: number;
  isoDate?: string;
  isToday?: boolean;
  plannedCount: number;
  completedCount: number;
  hasSharedReflection?: boolean;
  disabled?: boolean;
}

export type NotificationCategory =
  | "reflection"
  | "goal"
  | "review"
  | "schedule"
  | "partner"
  | "system";

export interface NotificationPreview {
  id: string;
  title: string;
  description: string;
  timestampLabel: string;
  category: NotificationCategory;
  unread?: boolean;
  href?: string;
  actor?: {
    name: string;
    initials?: string;
    avatarSrc?: string | null;
    tone?: "primary" | "accent" | "neutral";
  };
  actionLabel?: string;
}
