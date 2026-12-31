import { z } from "zod";
import {
  optionalTime,
  optionalUuid,
  recurrenceShape,
  refineParticipantsVisibility,
  refineRecurrence,
  reminderEnum,
  requiredDate,
  requiredTime,
  uuidList,
  visibilitySchema,
} from "@/features/quick-actions/schemas/shared";

export const activitySchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, "Give this activity a title.")
      .max(140, "Keep the title under 140 characters."),
    description: z.string().trim().max(2000, "Keep this under 2000 characters."),
    activityType: z.enum([
      "study_session",
      "exercise",
      "bible_study",
      "prayer_meeting",
      "book_discussion",
      "relationship_meeting",
      "university_application",
      "wedding_planning",
      "other",
    ]),
    activityDate: requiredDate("Choose a date."),
    startTime: requiredTime("Choose a start time."),
    endTime: optionalTime,
    location: z.string().trim().max(200, "Keep location under 200 characters."),
    participantIds: uuidList,
    goalId: optionalUuid,
    reminder: reminderEnum,
    visibility: visibilitySchema,
    ...recurrenceShape,
  })
  .superRefine((v, ctx) => {
    refineRecurrence(v, ctx);
    refineParticipantsVisibility(v, ctx);
    if (v.endTime && v.startTime && v.endTime <= v.startTime) {
      ctx.addIssue({
        code: "custom",
        path: ["endTime"],
        message: "End time must be after start time.",
      });
    }
  });

export type ActivityValues = z.input<typeof activitySchema>;
