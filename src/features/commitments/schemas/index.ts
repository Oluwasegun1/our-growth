import { z } from "zod";
import {
  categoryEnum,
  optionalTime,
  optionalUuid,
  ownershipSchema,
  recurrenceShape,
  refineOwnershipVisibility,
  refineRecurrence,
  reminderEnum,
  requiredDate,
  uuidList,
  visibilitySchema,
} from "@/features/quick-actions/schemas/shared";

export const commitmentSchema = z
  .object({
    ownership: ownershipSchema,
    participantIds: uuidList,
    responsibleMode: z.enum(["user", "shared"]),
    responsibleUserId: optionalUuid,
    title: z
      .string()
      .trim()
      .min(2, "Give your commitment a short title.")
      .max(140, "Keep the title under 140 characters."),
    description: z.string().trim().max(2000, "Keep this under 2000 characters."),
    category: categoryEnum,
    goalId: optionalUuid,
    projectId: optionalUuid,
    scheduledDate: requiredDate("Choose the date for this commitment."),
    scheduledTime: optionalTime,
    durationMinutes: z.string(),
    reminder: reminderEnum,
    visibility: visibilitySchema,
    ...recurrenceShape,
  })
  .superRefine((v, ctx) => {
    refineRecurrence(v, ctx);
    refineOwnershipVisibility(v, ctx);
  });

export type CommitmentValues = z.input<typeof commitmentSchema>;
