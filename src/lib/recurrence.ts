import type { Json } from "@/types/database";
import type { CommitmentStatus } from "@/types/domain";

export type RecurrenceKind =
  | "once"
  | "daily"
  | "week_task"
  | "month_task"
  | "weekdays"
  | "weekly"
  | "fortnightly"
  | "monthly"
  | "quarterly"
  | "interval";

export interface ParsedRecurrence {
  type: RecurrenceKind;
  days: number[];
  every: number;
  unit: "day" | "week" | "month";
  until: string | null;
  occurrences: Record<string, CommitmentStatus>;
}

export interface OccurrenceMatch {
  /** The calendar date being inspected (YYYY-MM-DD). */
  dateIso: string;
  /**
   * Key used to store/retrieve completion status in `occurrences`.
   * - For daily/weekly/monthly/weekdays/etc.: equals `dateIso` (resets fresh each occurrence).
   * - For `week_task` / `month_task`: equals the start date of that week/month window so completing it once marks it done for that period.
   */
  occurrenceKey: string;
  /** Human-readable schedule badge (e.g. "Daily", "Week task · Jan 2 – Jan 8"). */
  scheduleLabel: string;
  isPeriodSpan: boolean;
  periodStartIso: string;
  periodEndIso: string;
}

const VALID_STATUSES = new Set<CommitmentStatus>([
  "pending",
  "partial",
  "completed",
  "skipped",
  "rescheduled",
  "unlogged",
]);

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isValidIsoDate(value: unknown): value is string {
  return typeof value === "string" && ISO_DATE_RE.test(value);
}

export function parseIsoParts(iso: string): [number, number, number] {
  const [y, m, d] = iso.split("-").map(Number);
  return [y, m, d];
}

export function addDaysIso(iso: string, deltaDays: number): string {
  const [y, m, d] = parseIsoParts(iso);
  return new Date(Date.UTC(y, m - 1, d + deltaDays)).toISOString().slice(0, 10);
}

export function daysBetweenIso(startIso: string, endIso: string): number {
  const [sy, sm, sd] = parseIsoParts(startIso);
  const [ey, em, ed] = parseIsoParts(endIso);
  const startUtc = Date.UTC(sy, sm - 1, sd);
  const endUtc = Date.UTC(ey, em - 1, ed);
  return Math.round((endUtc - startUtc) / 86_400_000);
}

export function getUtcDayOfWeek(iso: string): number {
  const [y, m, d] = parseIsoParts(iso);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function daysInUtcMonth(year: number, month1Based: number): number {
  return new Date(Date.UTC(year, month1Based, 0)).getUTCDate();
}

export function addMonthsClampedIso(iso: string, monthsToAdd: number): string {
  const [y, m, d] = parseIsoParts(iso);
  const totalMonths = y * 12 + (m - 1) + monthsToAdd;
  const ny = Math.floor(totalMonths / 12);
  const nm = (((totalMonths % 12) + 12) % 12) + 1;
  const nd = Math.min(d, daysInUtcMonth(ny, nm));
  return `${String(ny).padStart(4, "0")}-${String(nm).padStart(2, "0")}-${String(nd).padStart(2, "0")}`;
}

export function formatShortMonthDay(iso: string): string {
  const [y, m, d] = parseIsoParts(iso);
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

export function parseRecurrence(raw: Json | null | undefined): ParsedRecurrence {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {
      type: "once",
      days: [],
      every: 1,
      unit: "week",
      until: null,
      occurrences: {},
    };
  }

  const obj = raw as Record<string, Json | undefined>;
  const rawType = typeof obj.type === "string" ? obj.type : "once";
  const type: RecurrenceKind =
    rawType === "daily" ||
    rawType === "week_task" ||
    rawType === "month_task" ||
    rawType === "weekdays" ||
    rawType === "weekly" ||
    rawType === "fortnightly" ||
    rawType === "monthly" ||
    rawType === "quarterly" ||
    rawType === "interval"
      ? rawType
      : "once";

  const days = Array.isArray(obj.days)
    ? obj.days
        .map((d) => Number(d))
        .filter((d) => Number.isInteger(d) && d >= 0 && d <= 6)
    : [];

  const everyRaw = Number(obj.every);
  const every =
    Number.isInteger(everyRaw) && everyRaw >= 1 && everyRaw <= 365
      ? everyRaw
      : 1;

  const unit: "day" | "week" | "month" =
    obj.unit === "day" || obj.unit === "month" ? obj.unit : "week";

  const until = isValidIsoDate(obj.until) ? obj.until : null;

  const occurrences: Record<string, CommitmentStatus> = {};
  if (
    obj.occurrences &&
    typeof obj.occurrences === "object" &&
    !Array.isArray(obj.occurrences)
  ) {
    for (const [k, val] of Object.entries(obj.occurrences)) {
      if (
        isValidIsoDate(k) &&
        typeof val === "string" &&
        VALID_STATUSES.has(val as CommitmentStatus)
      ) {
        occurrences[k] = val as CommitmentStatus;
      }
    }
  }

  return { type, days, every, unit, until, occurrences };
}

export function describeRecurrenceBase(rec: ParsedRecurrence): string | undefined {
  switch (rec.type) {
    case "once":
      return undefined;
    case "daily":
      return rec.until
        ? `Daily · until ${formatShortMonthDay(rec.until)}`
        : "Daily";
    case "week_task":
      return "Week task";
    case "month_task":
      return "Month task";
    case "weekdays":
      return "Selected weekdays";
    case "weekly":
      return rec.until
        ? `Weekly · until ${formatShortMonthDay(rec.until)}`
        : "Weekly";
    case "fortnightly":
      return "Every 2 weeks";
    case "monthly":
      return rec.until
        ? `Monthly · until ${formatShortMonthDay(rec.until)}`
        : "Monthly";
    case "quarterly":
      return "Quarterly";
    case "interval":
      return `Every ${rec.every} ${rec.every === 1 ? rec.unit : `${rec.unit}s`}`;
  }
}

/**
 * Determines whether a scheduled record occurs on `targetIso` (`YYYY-MM-DD`),
 * returning occurrence metadata when matched or `null` otherwise.
 */
export function matchRecurrenceOnDate(
  startIso: string,
  rawRecurrence: Json | null | undefined,
  targetIso: string,
): OccurrenceMatch | null {
  if (!isValidIsoDate(startIso) || !isValidIsoDate(targetIso)) return null;
  if (targetIso < startIso) return null;

  const rec = parseRecurrence(rawRecurrence);
  if (rec.until && targetIso > rec.until) return null;

  switch (rec.type) {
    case "once": {
      if (targetIso !== startIso) return null;
      return {
        dateIso: targetIso,
        occurrenceKey: startIso,
        scheduleLabel: "",
        isPeriodSpan: false,
        periodStartIso: startIso,
        periodEndIso: startIso,
      };
    }

    case "daily": {
      return {
        dateIso: targetIso,
        occurrenceKey: targetIso,
        scheduleLabel: describeRecurrenceBase(rec) ?? "Daily",
        isPeriodSpan: false,
        periodStartIso: targetIso,
        periodEndIso: targetIso,
      };
    }

    case "week_task": {
      const diff = daysBetweenIso(startIso, targetIso);
      const blockIndex = Math.floor(diff / 7);
      const periodStart = addDaysIso(startIso, blockIndex * 7);
      const naturalEnd = addDaysIso(periodStart, 6);
      const periodEnd =
        rec.until && rec.until < naturalEnd ? rec.until : naturalEnd;
      if (targetIso > periodEnd) return null;

      return {
        dateIso: targetIso,
        occurrenceKey: periodStart,
        scheduleLabel: `Week task · ${formatShortMonthDay(periodStart)} – ${formatShortMonthDay(periodEnd)}`,
        isPeriodSpan: true,
        periodStartIso: periodStart,
        periodEndIso: periodEnd,
      };
    }

    case "month_task": {
      const [sy, sm] = parseIsoParts(startIso);
      const [ty, tm] = parseIsoParts(targetIso);
      let k = Math.max(0, (ty - sy) * 12 + (tm - sm));
      if (addMonthsClampedIso(startIso, k) > targetIso && k > 0) {
        k -= 1;
      }
      const periodStart = addMonthsClampedIso(startIso, k);
      const nextPeriodStart = addMonthsClampedIso(startIso, k + 1);
      const naturalEnd = addDaysIso(nextPeriodStart, -1);
      const periodEnd =
        rec.until && rec.until < naturalEnd ? rec.until : naturalEnd;
      if (targetIso < periodStart || targetIso > periodEnd) return null;

      return {
        dateIso: targetIso,
        occurrenceKey: periodStart,
        scheduleLabel: `Month task · ${formatShortMonthDay(periodStart)} – ${formatShortMonthDay(periodEnd)}`,
        isPeriodSpan: true,
        periodStartIso: periodStart,
        periodEndIso: periodEnd,
      };
    }

    case "weekdays": {
      const dow = getUtcDayOfWeek(targetIso);
      if (!rec.days.includes(dow)) return null;
      return {
        dateIso: targetIso,
        occurrenceKey: targetIso,
        scheduleLabel: describeRecurrenceBase(rec) ?? "Weekdays",
        isPeriodSpan: false,
        periodStartIso: targetIso,
        periodEndIso: targetIso,
      };
    }

    case "weekly": {
      if (daysBetweenIso(startIso, targetIso) % 7 !== 0) return null;
      return {
        dateIso: targetIso,
        occurrenceKey: targetIso,
        scheduleLabel: describeRecurrenceBase(rec) ?? "Weekly",
        isPeriodSpan: false,
        periodStartIso: targetIso,
        periodEndIso: targetIso,
      };
    }

    case "fortnightly": {
      if (daysBetweenIso(startIso, targetIso) % 14 !== 0) return null;
      return {
        dateIso: targetIso,
        occurrenceKey: targetIso,
        scheduleLabel: "Every 2 weeks",
        isPeriodSpan: false,
        periodStartIso: targetIso,
        periodEndIso: targetIso,
      };
    }

    case "monthly": {
      const [sy, sm] = parseIsoParts(startIso);
      const [ty, tm] = parseIsoParts(targetIso);
      const mDiff = (ty - sy) * 12 + (tm - sm);
      if (mDiff < 0 || addMonthsClampedIso(startIso, mDiff) !== targetIso) {
        return null;
      }
      return {
        dateIso: targetIso,
        occurrenceKey: targetIso,
        scheduleLabel: describeRecurrenceBase(rec) ?? "Monthly",
        isPeriodSpan: false,
        periodStartIso: targetIso,
        periodEndIso: targetIso,
      };
    }

    case "quarterly": {
      const [sy, sm] = parseIsoParts(startIso);
      const [ty, tm] = parseIsoParts(targetIso);
      const mDiff = (ty - sy) * 12 + (tm - sm);
      if (
        mDiff < 0 ||
        mDiff % 3 !== 0 ||
        addMonthsClampedIso(startIso, mDiff) !== targetIso
      ) {
        return null;
      }
      return {
        dateIso: targetIso,
        occurrenceKey: targetIso,
        scheduleLabel: "Quarterly",
        isPeriodSpan: false,
        periodStartIso: targetIso,
        periodEndIso: targetIso,
      };
    }

    case "interval": {
      const every = Math.max(1, rec.every);
      if (rec.unit === "day") {
        if (daysBetweenIso(startIso, targetIso) % every !== 0) return null;
      } else if (rec.unit === "week") {
        if (daysBetweenIso(startIso, targetIso) % (every * 7) !== 0) return null;
      } else {
        const [sy, sm] = parseIsoParts(startIso);
        const [ty, tm] = parseIsoParts(targetIso);
        const mDiff = (ty - sy) * 12 + (tm - sm);
        if (
          mDiff < 0 ||
          mDiff % every !== 0 ||
          addMonthsClampedIso(startIso, mDiff) !== targetIso
        ) {
          return null;
        }
      }
      return {
        dateIso: targetIso,
        occurrenceKey: targetIso,
        scheduleLabel: describeRecurrenceBase(rec) ?? "Recurring",
        isPeriodSpan: false,
        periodStartIso: targetIso,
        periodEndIso: targetIso,
      };
    }
  }
}

/**
 * Resolves the status of a commitment on a specific occurrence key / date.
 * Each new day's occurrence of a recurring commitment starts fresh as `"pending"`
 * while preserving historical completions on prior dates.
 */
export function resolveCommitmentStatusForOccurrence(
  rowStatus: string,
  scheduledDate: string,
  rawRecurrence: Json | null | undefined,
  occurrenceKey: string,
): CommitmentStatus {
  const rec = parseRecurrence(rawRecurrence);
  const safeRowStatus: CommitmentStatus = VALID_STATUSES.has(
    rowStatus as CommitmentStatus,
  )
    ? (rowStatus as CommitmentStatus)
    : "pending";

  if (rec.type === "once") {
    return safeRowStatus;
  }

  const logged = rec.occurrences[occurrenceKey];
  if (logged) {
    return logged;
  }

  // Legacy backwards compatibility: if a recurring item was checked off on its original
  // creation date before per-day `occurrences` existed, preserve that day's status
  // while starting every subsequent day fresh as "pending".
  if (
    Object.keys(rec.occurrences).length === 0 &&
    occurrenceKey === scheduledDate
  ) {
    return safeRowStatus;
  }

  return "pending";
}

/**
 * Produces an updated `recurrence` JSON payload recording `status` for `occurrenceKey`.
 */
export function withUpdatedOccurrenceStatus(
  rawRecurrence: Json | null | undefined,
  occurrenceKey: string,
  status: CommitmentStatus,
): NonNullable<Json> {
  const base: Record<string, Json> =
    rawRecurrence &&
    typeof rawRecurrence === "object" &&
    !Array.isArray(rawRecurrence)
      ? { ...(rawRecurrence as Record<string, Json>) }
      : { type: "once" };

  const existingOccurrences =
    base.occurrences &&
    typeof base.occurrences === "object" &&
    !Array.isArray(base.occurrences)
      ? { ...(base.occurrences as Record<string, Json>) }
      : {};

  existingOccurrences[occurrenceKey] = status;

  // Keep JSON compact if years of history accumulate (retain latest 400 dates)
  const keys = Object.keys(existingOccurrences).sort();
  if (keys.length > 400) {
    for (const oldKey of keys.slice(0, keys.length - 400)) {
      delete existingOccurrences[oldKey];
    }
  }

  base.occurrences = existingOccurrences;
  return base;
}

export function encodeCommitmentInstanceId(
  commitmentId: string,
  occurrenceDateIso: string,
): string {
  return `${commitmentId}::${occurrenceDateIso}`;
}

export function decodeCommitmentInstanceId(rawId: string): {
  commitmentId: string;
  occurrenceDateIso: string | null;
} {
  const sepIndex = rawId.indexOf("::");
  if (sepIndex === -1) {
    return { commitmentId: rawId, occurrenceDateIso: null };
  }
  const commitmentId = rawId.slice(0, sepIndex);
  const datePart = rawId.slice(sepIndex + 2);
  return {
    commitmentId,
    occurrenceDateIso: isValidIsoDate(datePart) ? datePart : null,
  };
}
