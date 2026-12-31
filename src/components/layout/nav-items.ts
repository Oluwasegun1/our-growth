import {
  BookOpen,
  CalendarDays,
  Compass,
  FileText,
  FolderKanban,
  SunMedium,
  Users,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

/** Five primary bottom-tab items on mobile, also shown at the top of DesktopRail. */
export const PRIMARY_NAV_ITEMS: readonly NavItem[] = [
  {
    label: "Today",
    href: "/dashboard",
    icon: SunMedium,
  },
  {
    label: "Goals",
    href: "/goals",
    icon: Compass,
  },
  {
    label: "Growth",
    href: "/growth",
    icon: BookOpen,
  },
  {
    label: "Calendar",
    href: "/calendar",
    icon: CalendarDays,
  },
  {
    label: "Reviews",
    href: "/reviews",
    icon: FileText,
  },
] as const;

/** Collaborative & shared-planning destinations surfaced in DesktopRail and top headers. */
export const COLLABORATION_NAV_ITEMS: readonly NavItem[] = [
  {
    label: "Plans & savings",
    href: "/plans",
    icon: FolderKanban,
  },
  {
    label: "People",
    href: "/people",
    icon: Users,
  },
] as const;
