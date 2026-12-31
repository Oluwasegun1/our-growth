import { z } from "zod";
import {
  optionalDate,
  ownershipSchema,
  refineDateOrder,
  refineOwnershipVisibility,
  uuidList,
  visibilitySchema,
} from "@/features/quick-actions/schemas/shared";

export const projectSchema = z
  .object({
    ownership: ownershipSchema,
    name: z
      .string()
      .trim()
      .min(2, "Give this project a name.")
      .max(140),
    description: z.string().trim().max(2000),
    notes: z.string().trim().max(10000),
    category: z.enum([
      "home",
      "travel",
      "business",
      "moving",
      "celebration",
      "family",
      "other",
    ]),
    startDate: optionalDate,
    targetDate: optionalDate,
    participantIds: uuidList,
    linkedGoalIds: uuidList,
    linkedSavingsGoalIds: uuidList,
    milestones: z.array(z.string().max(160)),
    tasks: z.array(z.string().max(160)),
    status: z.enum(["planning", "active", "on_hold"]),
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
  });

export type ProjectValues = z.input<typeof projectSchema>;
