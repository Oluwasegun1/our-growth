import {
  Bell,
  Lock,
  Palette,
  ShieldCheck,
  User,
  Users,
  type LucideIcon,
} from "lucide-react";

export interface SettingsSectionItem {
  label: string;
  href: string;
  description: string;
  icon: LucideIcon;
}

export const SETTINGS_SECTIONS: readonly SettingsSectionItem[] = [
  {
    label: "Profile",
    href: "/settings/profile",
    description: "Display name, initials, and timezone preferences.",
    icon: User,
  },
  {
    label: "People & workspace",
    href: "/people",
    description:
      "Workspace members, partner invitations, and collaboration history.",
    icon: Users,
  },
  {
    label: "Appearance",
    href: "/settings/appearance",
    description: "Light, dark, or system theme preferences.",
    icon: Palette,
  },
  {
    label: "Notifications",
    href: "/settings/notifications",
    description: "Gentle check-in reminders and weekly review nudges.",
    icon: Bell,
  },
  {
    label: "Privacy",
    href: "/settings/privacy",
    description: "Default visibility controls and private note encryption.",
    icon: Lock,
  },
  {
    label: "Account",
    href: "/settings/account",
    description: "Email, workspace membership, and sign-in security.",
    icon: ShieldCheck,
  },
] as const;
