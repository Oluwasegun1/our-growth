import { z } from "zod";
import {
  categoryEnum,
  optionalDate,
  optionalPositiveNumber,
  optionalUuid,
  ownershipSchema,
  refineDateOrder,
  refineOwnershipVisibility,
  uuidList,
  visibilitySchema,
} from "@/features/quick-actions/schemas/shared";

export const goalMilestoneInputSchema = z.object({
  title: z.string().max(140),
  responsibleMode: z.enum(["user", "shared"]),
  responsibleUserId: optionalUuid,
});

export const goalSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, "Give your goal a clear title.")
      .max(140, "Keep the title under 140 characters."),
    description: z.string().trim().max(2000, "Keep this under 2000 characters."),
    category: categoryEnum,
    ownership: ownershipSchema,
    participantIds: uuidList,
    desiredOutcome: z
      .string()
      .trim()
      .max(1000, "Keep this under 1000 characters."),
    goalType: z.enum(["qualitative", "measurable"]),
    targetValue: optionalPositiveNumber,
    unit: z.string().trim().max(40, "Keep the unit under 40 characters."),
    startDate: optionalDate,
    targetDate: optionalDate,
    priority: z.enum(["low", "medium", "high"]),
    status: z.enum(["not_started", "in_progress", "paused"]),
    health: z.enum(["on_track", "at_risk"]),
    milestones: z.array(goalMilestoneInputSchema),
    visibility: visibilitySchema,
  })
  .superRefine((v, ctx) => {
    refineOwnershipVisibility(v, ctx);
    refineDateOrder(
      v.startDate,
      v.targetDate,
      ctx,
      "targetDate",
      "Target date must be on or after the start date.",
    );
    if (v.goalType === "measurable" && v.targetValue.trim() === "") {
      ctx.addIssue({
        code: "custom",
        path: ["targetValue"],
        message: "Enter a target number for a measurable goal.",
      });
    }
  });

export type GoalMilestoneInput = z.infer<typeof goalMilestoneInputSchema>;
export type GoalValues = z.input<typeof goalSchema>;
