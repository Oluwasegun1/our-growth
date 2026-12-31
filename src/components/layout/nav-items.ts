import {
  BookOpen,
  CalendarDays,
  Compass,
  FileText,
  SunMedium,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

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
