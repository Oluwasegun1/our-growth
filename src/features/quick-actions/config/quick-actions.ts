import {
  BookMarked,
  BookOpen,
  CalendarPlus,
  CheckCircle2,
  Compass,
  FolderKanban,
  GraduationCap,
  HandHeart,
  HeartHandshake,
  MessageCircleHeart,
  PenLine,
  Wallet,
} from "lucide-react";
import type {
  QuickActionDefinition,
  QuickActionGroupId,
  QuickActionId,
} from "@/features/quick-actions/types/quick-actions";

export const QUICK_ACTION_GROUPS: readonly {
  id: QuickActionGroupId;
  label: string;
}[] = [
  { id: "primary", label: "Primary" },
  { id: "growth", label: "Personal growth" },
  { id: "shared", label: "Shared plans" },
  { id: "academic", label: "Academic and career" },
];

const CHECK_IN_REASON =
  "Check-in answers are private reflections and must be stored encrypted. The encrypted note service (Milestone 07) is not built yet, so nothing can be saved.";

export const QUICK_ACTIONS: readonly QuickActionDefinition[] = [
  {
    id: "commitment",
    title: "Daily commitment",
    description: "Add an intentional action for today's focus.",
    icon: CheckCircle2,
    group: "primary",
    primary: true,
    presentation: "sheet",
    availability: "available",
    destination: "/dashboard",
    keywords: ["habit", "task", "daily", "recurring", "routine"],
  },
  {
    id: "goal",
    title: "Personal or shared goal",
    description: "Define a spiritual, academic, reading or life milestone.",
    icon: Compass,
    group: "primary",
    primary: true,
    presentation: "page",
    availability: "available",
    destination: "/goals",
    keywords: ["milestone", "target", "objective", "outcome"],
  },
  {
    id: "activity",
    title: "Scheduled activity",
    description: "Place a study block, walk or book talk on the calendar.",
    icon: CalendarPlus,
    group: "primary",
    primary: true,
    presentation: "sheet",
    availability: "available",
    destination: "/calendar",
    keywords: ["calendar", "event", "study", "meeting", "walk"],
  },
  {
    id: "reflection",
    title: "Notebook reflection",
    description: "Capture a thought for weekly review.",
    icon: PenLine,
    group: "growth",
    presentation: "fullsheet",
    availability: "available",
    destination: "/reviews",
    keywords: ["journal", "write", "thought", "gratitude", "diary"],
  },
  {
    id: "reading-note",
    title: "Book or conversation note",
    description: "Log a chapter highlight or topic to discuss together.",
    icon: BookOpen,
    group: "growth",
    presentation: "fullsheet",
    availability: "available",
    destination: "/growth",
    keywords: ["book", "reading", "highlight", "discussion", "question"],
  },
  {
    id: "scripture",
    title: "Scripture reading",
    description: "Record a Bible reading or reading plan.",
    icon: BookMarked,
    group: "growth",
    presentation: "sheet",
    availability: "available",
    destination: "/growth",
    keywords: ["bible", "passage", "devotion", "plan"],
  },
  {
    id: "prayer",
    title: "Prayer session",
    description: "Plan personal or shared prayer time.",
    icon: HandHeart,
    group: "growth",
    presentation: "sheet",
    availability: "available",
    destination: "/growth",
    keywords: ["pray", "intercession", "quiet time"],
  },
  {
    id: "personal-check-in",
    title: "Personal check-in",
    description: "Reflect on your own progress.",
    icon: MessageCircleHeart,
    group: "growth",
    presentation: "fullsheet",
    availability: "unavailable",
    unavailableReason: CHECK_IN_REASON,
    destination: "/reviews",
    keywords: ["review", "reflect", "progress"],
  },
  {
    id: "savings",
    title: "Savings goal",
    description: "Save together towards something meaningful.",
    icon: Wallet,
    group: "shared",
    presentation: "page",
    availability: "available",
    destination: "/plans",
    keywords: ["money", "budget", "finance", "fund"],
  },
  {
    id: "project",
    title: "Shared project",
    description: "Organise an important plan or undertaking together.",
    icon: FolderKanban,
    group: "shared",
    presentation: "page",
    availability: "available",
    destination: "/plans",
    keywords: ["plan", "home", "moving", "holiday", "business"],
  },
  {
    id: "wedding",
    title: "Wedding plan",
    description: "Organise preparations, budgets and decisions.",
    icon: HeartHandshake,
    group: "shared",
    presentation: "page",
    availability: "available",
    destination: "/plans",
    keywords: ["marriage", "ceremony", "guests", "vendors"],
  },
  {
    id: "relationship-check-in",
    title: "Relationship check-in",
    description: "Share how things are going, revealed together.",
    icon: MessageCircleHeart,
    group: "shared",
    presentation: "fullsheet",
    availability: "unavailable",
    unavailableReason: `${CHECK_IN_REASON} The sealed submit-then-reveal flow between partners is also not built yet.`,
    destination: "/reviews",
    keywords: ["review", "us", "partner", "feelings"],
  },
  {
    id: "academic",
    title: "Academic application",
    description: "Track a programme, university or funding opportunity.",
    icon: GraduationCap,
    group: "academic",
    presentation: "page",
    availability: "available",
    destination: "/growth",
    keywords: ["university", "masters", "scholarship", "admission", "funding"],
  },
];

export function getQuickAction(
  id: string,
): QuickActionDefinition | undefined {
  return QUICK_ACTIONS.find((action) => action.id === id);
}

export const PAGE_ACTION_IDS: readonly QuickActionId[] = QUICK_ACTIONS.filter(
  (a) => a.presentation === "page",
).map((a) => a.id);

export function searchQuickActions(
  query: string,
): readonly QuickActionDefinition[] {
  const q = query.trim().toLowerCase();
  if (!q) return QUICK_ACTIONS;
  return QUICK_ACTIONS.filter((action) =>
    [action.title, action.description, ...action.keywords]
      .join(" ")
      .toLowerCase()
      .includes(q),
  );
}
