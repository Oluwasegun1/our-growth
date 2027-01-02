import { z } from "zod";
import { addDaysIso, addMonthsClampedIso } from "@/lib/recurrence";
import type { Json } from "@/types/database";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export const requiredDate = (message = "Choose a date.") =>
  z.string().regex(DATE_RE, message);
export const optionalDate = z
  .string()
  .refine((v) => v === "" || DATE_RE.test(v), "Enter a valid date.");
export const requiredTime = (message = "Choose a time.") =>
  z.string().regex(TIME_RE, message);
export const optionalTime = z
  .string()
  .refine((v) => v === "" || TIME_RE.test(v), "Enter a valid time.");
export const optionalPositiveNumber = z
  .string()
  .refine(
    (v) => v === "" || (Number.isFinite(Number(v)) && Number(v) > 0),
    "Enter a number greater than zero.",
  );
export const visibilitySchema = z.enum(["private", "counts_only", "shared"]);
export const ownershipSchema = z.enum(["personal", "shared"]);

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const optionalUuid = z
  .string()
  .refine((v) => v === "" || UUID_RE.test(v), "Choose a valid option.");
export const uuidList = z.array(z.string().regex(UUID_RE, "Invalid selection."));
export const optionalWholeNumber = z
  .string()
  .refine(
    (v) => v === "" || (/^\d+$/.test(v) && Number(v) > 0),
    "Enter a whole number greater than zero.",
  );

export const categoryEnum = z.enum([
  "spiritual",
  "academic",
  "career",
  "financial",
  "reading_learning",
  "health_wellbeing",
  "relationship",
  "personal_development",
  "family_home",
  "other",
]);
export const reminderEnum = z.enum([
  "none",
  "at_time",
  "15_min",
  "1_hour",
  "1_day",
]);
export const currencyEnum = z.enum(["NGN", "USD", "GBP", "EUR", "CAD"]);

export const recurrenceShape = {
  recurrenceType: z.enum([
    "once",
    "daily",
    "week_task",
    "month_task",
    "weekdays",
    "weekly",
    "fortnightly",
    "monthly",
    "quarterly",
    "interval",
  ]),
  weekdays: z.array(z.number().int().min(0).max(6)),
  intervalEvery: z.string(),
  intervalUnit: z.enum(["day", "week", "month"]),
  recurrenceHorizon: z.enum(["ongoing", "1_week", "1_month", "until_date"]),
  recurrenceUntil: optionalDate,
};

export interface RecurrenceValues {
  recurrenceType: z.infer<typeof recurrenceShape.recurrenceType>;
  weekdays: number[];
  intervalEvery: string;
  intervalUnit: "day" | "week" | "month";
  recurrenceHorizon: "ongoing" | "1_week" | "1_month" | "until_date";
  recurrenceUntil: string;
}

export const RECURRENCE_DEFAULTS: RecurrenceValues = {
  recurrenceType: "once",
  weekdays: [],
  intervalEvery: "2",
  intervalUnit: "week",
  recurrenceHorizon: "ongoing",
  recurrenceUntil: "",
};

export function refineRecurrence(
  v: RecurrenceValues & { scheduledDate?: string; activityDate?: string },
  ctx: z.RefinementCtx,
) {
  if (v.recurrenceType === "weekdays" && v.weekdays.length === 0) {
    ctx.addIssue({
      code: "custom",
      path: ["weekdays"],
      message: "Choose at least one weekday.",
    });
  }
  if (v.recurrenceType === "interval") {
    const n = Number(v.intervalEvery);
    if (!Number.isInteger(n) || n < 1 || n > 365) {
      ctx.addIssue({
        code: "custom",
        path: ["intervalEvery"],
        message: "Enter a whole number between 1 and 365.",
      });
    }
  }
  if (v.recurrenceType !== "once" && v.recurrenceHorizon === "until_date") {
    const startIso = v.scheduledDate || v.activityDate || "";
    if (!v.recurrenceUntil) {
      ctx.addIssue({
        code: "custom",
        path: ["recurrenceUntil"],
        message: "Choose an end date.",
      });
    } else if (startIso && v.recurrenceUntil < startIso) {
      ctx.addIssue({
        code: "custom",
        path: ["recurrenceUntil"],
        message: "End date must be on or after the start date.",
      });
    }
  }
}

export function refineParticipantsVisibility(
  v: { participantIds: string[]; visibility: string },
  ctx: z.RefinementCtx,
) {
  if (v.participantIds.length > 0 && v.visibility !== "shared") {
    ctx.addIssue({
      code: "custom",
      path: ["visibility"],
      message: "Records with participants must be shared.",
    });
  }
}

export function refineOwnershipVisibility(
  v: { ownership: string; visibility: string },
  ctx: z.RefinementCtx,
) {
  if (v.ownership === "shared" && v.visibility !== "shared") {
    ctx.addIssue({
      code: "custom",
      path: ["visibility"],
      message: "Shared items must have shared visibility.",
    });
  }
}

export function refineDateOrder(
  start: string,
  end: string,
  ctx: z.RefinementCtx,
  path: string,
  message: string,
) {
  if (start && end && end < start) {
    ctx.addIssue({ code: "custom", path: [path], message });
  }
}

export function toRecurrence(
  v: RecurrenceValues,
  startDateIso?: string,
): NonNullable<Json> {
  if (v.recurrenceType === "once") {
    return { type: "once" };
  }

  let until: string | undefined;
  if (v.recurrenceHorizon === "until_date" && v.recurrenceUntil) {
    until = v.recurrenceUntil;
  } else if (v.recurrenceHorizon === "1_week" && startDateIso) {
    until = addDaysIso(startDateIso, 6);
  } else if (v.recurrenceHorizon === "1_month" && startDateIso) {
    until = addDaysIso(addMonthsClampedIso(startDateIso, 1), -1);
  }

  const base: Record<string, Json> = { type: v.recurrenceType };
  if (until) {
    base.until = until;
  }

  if (v.recurrenceType === "weekdays") {
    base.days = [...v.weekdays].sort();
  } else if (v.recurrenceType === "interval") {
    base.every = Number(v.intervalEvery);
    base.unit = v.intervalUnit;
  }

  return base;
}

export function blankToNull(value: string | undefined): string | null {
  const trimmed = (value ?? "").trim();
  return trimmed === "" ? null : trimmed;
}

export function numberOrNull(value: string): number | null {
  return value.trim() === "" ? null : Number(value);
}

export function cleanList(values: readonly string[]): string[] {
  return values.map((v) => v.trim()).filter(Boolean);
}

/** Local calendar date as YYYY-MM-DD. */
export function todayIsoDate(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}
