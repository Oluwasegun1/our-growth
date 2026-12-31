import { z } from "zod";
import {
  optionalTime,
  optionalUuid,
  ownershipSchema,
  recurrenceShape,
  refineOwnershipVisibility,
  refineRecurrence,
  reminderEnum,
  requiredDate,
  requiredTime,
  uuidList,
  visibilitySchema,
} from "@/features/quick-actions/schemas/shared";

export const activitySchema = z
  .object({
    ownership: ownershipSchema,
    title: z
      .string()
      .trim()
      .min(2, "Give this activity a title.")
      .max(140, "Keep the title under 140 characters."),
    description: z.string().trim().max(2000, "Keep this under 2000 characters."),
    notes: z.string().trim().max(4000, "Keep notes under 4000 characters."),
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
    status: z.enum(["planned", "in_progress", "completed"]),
    activityDate: requiredDate("Choose a date."),
    startTime: requiredTime("Choose a start time."),
    endTime: optionalTime,
    location: z.string().trim().max(200, "Keep location under 200 characters."),
    participantIds: uuidList,
    responsibleMode: z.enum(["user", "shared"]),
    responsibleUserId: optionalUuid,
    goalId: optionalUuid,
    projectId: optionalUuid,
    reminder: reminderEnum,
    visibility: visibilitySchema,
    ...recurrenceShape,
  })
  .superRefine((v, ctx) => {
    refineRecurrence(v, ctx);
    refineOwnershipVisibility(v, ctx);
    if (v.endTime && v.startTime && v.endTime <= v.startTime) {
      ctx.addIssue({
        code: "custom",
        path: ["endTime"],
        message: "End time must be after start time.",
      });
    }
  });

export type ActivityValues = z.input<typeof activitySchema>;
