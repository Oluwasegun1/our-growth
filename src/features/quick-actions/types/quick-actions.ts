import type { LucideIcon } from "lucide-react";

export type QuickActionId =
  | "commitment"
  | "goal"
  | "activity"
  | "reflection"
  | "reading-note"
  | "scripture"
  | "prayer"
  | "personal-check-in"
  | "savings"
  | "project"
  | "wedding"
  | "relationship-check-in"
  | "academic";

export type QuickActionGroupId = "primary" | "growth" | "shared" | "academic";

/** How a creation flow is presented. `page` navigates to `/new/[id]`. */
export type QuickActionPresentation = "dialog" | "sheet" | "fullsheet" | "page";

/** `available` saves to Supabase. `unavailable` shows the form but cannot save yet. */
export type QuickActionAvailability = "available" | "unavailable";

export interface QuickActionDefinition {
  id: QuickActionId;
  title: string;
  description: string;
  icon: LucideIcon;
  group: QuickActionGroupId;
  /** Shown in the compact panel before "View all actions". */
  primary?: boolean;
  presentation: QuickActionPresentation;
  availability: QuickActionAvailability;
  /** Shown when availability is `unavailable`. Names the missing dependency. */
  unavailableReason?: string;
  /** Where the user lands after a page-based creation succeeds. */
  destination: string;
  keywords: readonly string[];
}

export interface CreationFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export interface ActionResult<T = undefined> {
  ok: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
  data?: T;
}

export interface SelectOption {
  value: string;
  label: string;
}
