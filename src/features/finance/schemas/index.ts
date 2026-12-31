import { z } from "zod";
import {
  currencyEnum,
  optionalDate,
  optionalUuid,
  ownershipSchema,
  refineOwnershipVisibility,
  uuidList,
  visibilitySchema,
} from "@/features/quick-actions/schemas/shared";

export const savingsGoalSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Give this savings goal a name.")
      .max(140),
    description: z.string().trim().max(2000),
    targetAmount: z
      .string()
      .refine(
        (v) => v.trim() !== "" && Number.isFinite(Number(v)) && Number(v) > 0,
        "Enter a target amount greater than zero.",
      ),
    currency: currencyEnum,
    targetDate: optionalDate,
    ownership: ownershipSchema,
    participantIds: uuidList,
    contributionArrangement: z.enum(["flexible", "equal", "proportional"]),
    projectId: optionalUuid,
    visibility: visibilitySchema,
  })
  .superRefine((v, ctx) => refineOwnershipVisibility(v, ctx));

export type SavingsGoalValues = z.input<typeof savingsGoalSchema>;
