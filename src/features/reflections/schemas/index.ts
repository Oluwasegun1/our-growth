import { z } from "zod";
import {
  optionalUuid,
  requiredDate,
} from "@/features/quick-actions/schemas/shared";

/**
 * Reflections are locked to `shared` until the encrypted private-note service
 * (Milestone 07) exists, so private plaintext is never written to the database.
 */
export const reflectionSchema = z.object({
  title: z.string().trim().max(140, "Keep the title under 140 characters."),
  content: z
    .string()
    .trim()
    .min(1, "Write a short thought before saving.")
    .max(20000, "Keep this under 20,000 characters."),
  category: z.enum([
    "general",
    "gratitude",
    "learning",
    "challenge",
    "growth",
    "relationship",
    "spiritual",
  ]),
  reflectionDate: requiredDate("Choose a date."),
  goalId: optionalUuid,
  visibility: z.literal("shared"),
});

export type ReflectionValues = z.input<typeof reflectionSchema>;
