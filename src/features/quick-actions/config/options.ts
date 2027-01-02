import type { SelectOption } from "@/features/quick-actions/types/quick-actions";

export const CATEGORY_OPTIONS: readonly SelectOption[] = [
  { value: "spiritual", label: "Spiritual" },
  { value: "academic", label: "Academic" },
  { value: "career", label: "Career" },
  { value: "financial", label: "Financial" },
  { value: "reading_learning", label: "Reading and learning" },
  { value: "health_wellbeing", label: "Health and wellbeing" },
  { value: "relationship", label: "Relationship" },
  { value: "personal_development", label: "Personal development" },
  { value: "family_home", label: "Family and home" },
  { value: "other", label: "Other" },
];

export const ACTIVITY_TYPE_OPTIONS: readonly SelectOption[] = [
  { value: "study_session", label: "Study session" },
  { value: "exercise", label: "Exercise" },
  { value: "bible_study", label: "Bible study" },
  { value: "prayer_meeting", label: "Prayer meeting" },
  { value: "book_discussion", label: "Book discussion" },
  { value: "relationship_meeting", label: "Relationship meeting" },
  { value: "university_application", label: "University application session" },
  { value: "wedding_planning", label: "Wedding planning session" },
  { value: "other", label: "Other" },
];

export const REMINDER_OPTIONS: readonly SelectOption[] = [
  { value: "none", label: "No reminder" },
  { value: "at_time", label: "At the scheduled time" },
  { value: "15_min", label: "15 minutes before" },
  { value: "1_hour", label: "1 hour before" },
  { value: "1_day", label: "1 day before" },
];

export const RECURRENCE_OPTIONS: readonly SelectOption[] = [
  { value: "once", label: "Single day (one-time)" },
  { value: "daily", label: "Everyday (Daily)" },
  { value: "week_task", label: "Task for a week (7-day window)" },
  { value: "month_task", label: "Task for a month (1-month window)" },
  { value: "weekdays", label: "Selected weekdays" },
  { value: "weekly", label: "Weekly (same day each week)" },
  { value: "fortnightly", label: "Fortnightly (every 2 weeks)" },
  { value: "monthly", label: "Monthly (same date each month)" },
  { value: "quarterly", label: "Quarterly" },
  { value: "interval", label: "Every N days, weeks or months" },
];

export const RECURRENCE_HORIZON_OPTIONS: readonly SelectOption[] = [
  { value: "ongoing", label: "Ongoing (every new day / cycle)" },
  { value: "1_week", label: "For 1 week (7 days)" },
  { value: "1_month", label: "For 1 month" },
  { value: "until_date", label: "Until a specific end date" },
];

export const INTERVAL_UNIT_OPTIONS: readonly SelectOption[] = [
  { value: "day", label: "days" },
  { value: "week", label: "weeks" },
  { value: "month", label: "months" },
];

export const WEEKDAY_LABELS = [
  { value: 1, short: "Mon", long: "Monday" },
  { value: 2, short: "Tue", long: "Tuesday" },
  { value: 3, short: "Wed", long: "Wednesday" },
  { value: 4, short: "Thu", long: "Thursday" },
  { value: 5, short: "Fri", long: "Friday" },
  { value: 6, short: "Sat", long: "Saturday" },
  { value: 0, short: "Sun", long: "Sunday" },
] as const;

export const DURATION_OPTIONS: readonly SelectOption[] = [
  { value: "", label: "Not set" },
  { value: "15", label: "15 minutes" },
  { value: "30", label: "30 minutes" },
  { value: "45", label: "45 minutes" },
  { value: "60", label: "1 hour" },
  { value: "90", label: "1.5 hours" },
  { value: "120", label: "2 hours" },
  { value: "180", label: "3 hours" },
];

export const PRIORITY_OPTIONS: readonly SelectOption[] = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
];

export const GOAL_STATUS_OPTIONS: readonly SelectOption[] = [
  { value: "not_started", label: "Not started" },
  { value: "in_progress", label: "In progress" },
  { value: "paused", label: "Paused" },
];

export const HEALTH_OPTIONS: readonly SelectOption[] = [
  { value: "on_track", label: "On track" },
  { value: "at_risk", label: "At risk" },
];

export const OWNERSHIP_OPTIONS: readonly SelectOption[] = [
  { value: "personal", label: "Personal" },
  { value: "shared", label: "Shared with partner" },
];

export const REFLECTION_CATEGORY_OPTIONS: readonly SelectOption[] = [
  { value: "general", label: "General" },
  { value: "gratitude", label: "Gratitude" },
  { value: "learning", label: "Learning" },
  { value: "challenge", label: "Challenge" },
  { value: "growth", label: "Growth" },
  { value: "relationship", label: "Relationship" },
  { value: "spiritual", label: "Spiritual" },
];

export const REFLECTION_PROMPTS: readonly string[] = [
  "What am I thinking about?",
  "What did I learn?",
  "What challenged me?",
  "What am I grateful for?",
  "What could I have done differently?",
  "What do I want to remember?",
];

export const READING_KIND_OPTIONS: readonly SelectOption[] = [
  { value: "book_note", label: "Book note" },
  { value: "highlight", label: "Reading highlight" },
  { value: "discussion_topic", label: "Discussion topic" },
  { value: "conversation_note", label: "Conversation note" },
  { value: "question", label: "Question to explore" },
];

export const DEGREE_OPTIONS: readonly SelectOption[] = [
  { value: "bachelor", label: "Bachelor's" },
  { value: "master", label: "Master's" },
  { value: "phd", label: "PhD / Doctorate" },
  { value: "diploma", label: "Diploma" },
  { value: "certificate", label: "Certificate" },
  { value: "other", label: "Other" },
];

export const APPLICATION_STATUS_OPTIONS: readonly SelectOption[] = [
  { value: "researching", label: "Researching" },
  { value: "preparing", label: "Preparing" },
  { value: "submitted", label: "Submitted" },
  { value: "interview", label: "Interview" },
  { value: "offer", label: "Offer received" },
  { value: "accepted", label: "Accepted" },
  { value: "declined", label: "Declined" },
  { value: "rejected", label: "Not successful" },
];

export const CURRENCY_OPTIONS: readonly SelectOption[] = [
  { value: "NGN", label: "NGN – Nigerian naira" },
  { value: "USD", label: "USD – US dollar" },
  { value: "GBP", label: "GBP – Pound sterling" },
  { value: "EUR", label: "EUR – Euro" },
  { value: "CAD", label: "CAD – Canadian dollar" },
];

export const ARRANGEMENT_OPTIONS: readonly SelectOption[] = [
  { value: "flexible", label: "Flexible – contribute when able" },
  { value: "equal", label: "Equal shares" },
  { value: "proportional", label: "Proportional to income" },
];

export const PROJECT_CATEGORY_OPTIONS: readonly SelectOption[] = [
  { value: "home", label: "Setting up a home" },
  { value: "moving", label: "Moving" },
  { value: "travel", label: "Holiday or travel" },
  { value: "business", label: "Joint business" },
  { value: "celebration", label: "Celebration" },
  { value: "family", label: "Family" },
  { value: "other", label: "Other" },
];

export const PROJECT_STATUS_OPTIONS: readonly SelectOption[] = [
  { value: "planning", label: "Planning" },
  { value: "active", label: "Active" },
  { value: "on_hold", label: "On hold" },
];

export const WEDDING_TYPE_OPTIONS: readonly SelectOption[] = [
  { value: "traditional", label: "Traditional" },
  { value: "church", label: "Church" },
  { value: "civil", label: "Civil" },
  { value: "other", label: "Other" },
];

export const BIBLE_BOOKS: readonly string[] = [
  "Genesis", "Exodus", "Leviticus", "Numbers", "Deuteronomy", "Joshua", "Judges", "Ruth",
  "1 Samuel", "2 Samuel", "1 Kings", "2 Kings", "1 Chronicles", "2 Chronicles", "Ezra",
  "Nehemiah", "Esther", "Job", "Psalms", "Proverbs", "Ecclesiastes", "Song of Solomon",
  "Isaiah", "Jeremiah", "Lamentations", "Ezekiel", "Daniel", "Hosea", "Joel", "Amos",
  "Obadiah", "Jonah", "Micah", "Nahum", "Habakkuk", "Zephaniah", "Haggai", "Zechariah",
  "Malachi", "Matthew", "Mark", "Luke", "John", "Acts", "Romans", "1 Corinthians",
  "2 Corinthians", "Galatians", "Ephesians", "Philippians", "Colossians", "1 Thessalonians",
  "2 Thessalonians", "1 Timothy", "2 Timothy", "Titus", "Philemon", "Hebrews", "James",
  "1 Peter", "2 Peter", "1 John", "2 John", "3 John", "Jude", "Revelation",
];

export const CHECK_IN_PROMPTS = {
  personal: [
    { key: "a1", label: "What went well?" },
    { key: "a2", label: "What did I learn?" },
    { key: "a3", label: "What could be better?" },
    { key: "a4", label: "What is my next priority?" },
  ],
  relationship: [
    { key: "a1", label: "How am I feeling about us?" },
    { key: "a2", label: "What has been going well?" },
    { key: "a3", label: "What do I need more of?" },
    { key: "a4", label: "What should we work on together?" },
  ],
} as const;

export function labelFor(
  options: readonly SelectOption[],
  value: string,
): string {
  return options.find((o) => o.value === value)?.label ?? value;
}
