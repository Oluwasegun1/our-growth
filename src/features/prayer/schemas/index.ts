import { z } from "zod";
import {
  refineParticipantsVisibility,
  requiredDate,
  requiredTime,
  uuidList,
  visibilitySchema,
} from "@/features/quick-actions/schemas/shared";

export const prayerSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, "Give this prayer session a title.")
      .max(140),
    sessionDate: requiredDate("Choose a date."),
    startTime: requiredTime("Choose a start time."),
    durationMinutes: z
      .string()
      .refine(
        (v) => /^\d+$/.test(v) && Number(v) >= 1 && Number(v) <= 720,
        "Choose a duration between 1 and 720 minutes.",
      ),
    participantIds: uuidList,
    focus: z.string().trim().max(2000),
    visibility: visibilitySchema,
  })
  .superRefine((v, ctx) => refineParticipantsVisibility(v, ctx));

export type PrayerValues = z.input<typeof prayerSchema>;
