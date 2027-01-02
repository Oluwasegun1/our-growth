export const PROGRESS_STEP_PERCENTAGES = [
  0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100,
] as const;

export interface GoalProgressInput {
  goalType: string;
  currentValue: number;
  targetValue: number | null;
  status: string;
  milestones?: readonly { completed: boolean }[];
}

export function formatGoalMetricNumber(value: number): string {
  if (!Number.isFinite(value)) return "0";
  if (Number.isInteger(value)) return String(value);
  return Number(value.toFixed(2)).toString();
}

export function computeGoalProgress({
  goalType,
  currentValue,
  targetValue,
  status,
  milestones,
}: GoalProgressInput): number {
  const safeCurrent = Number.isFinite(currentValue)
    ? Math.max(0, currentValue)
    : 0;

  if (goalType === "measurable" && targetValue && targetValue > 0) {
    if (status === "completed" && safeCurrent <= 0) {
      return 100;
    }
    return Math.min(100, Math.max(0, Math.round((safeCurrent / targetValue) * 100)));
  }

  if (safeCurrent > 0) {
    return Math.min(100, Math.max(0, Math.round(safeCurrent)));
  }

  if (status === "completed") {
    return 100;
  }

  if (milestones && milestones.length > 0) {
    const completedCount = milestones.filter((m) => m.completed).length;
    return Math.round((completedCount / milestones.length) * 100);
  }

  return 0;
}

export function formatGoalTargetLabel(input: {
  goalType: string;
  currentValue: number;
  targetValue: number | null;
  unit: string | null;
  targetDateLabel?: string | null;
}): string {
  if (
    input.goalType === "measurable" &&
    input.targetValue &&
    input.targetValue > 0
  ) {
    const metric = `${formatGoalMetricNumber(input.currentValue)} / ${formatGoalMetricNumber(input.targetValue)}${
      input.unit ? ` ${input.unit}` : ""
    }`.trim();
    return input.targetDateLabel
      ? `${metric} · ${input.targetDateLabel}`
      : metric;
  }

  return input.targetDateLabel || "Progress";
}
