import { z } from "zod";
import {
  ownershipSchema,
  refineOwnershipVisibility,
  requiredDate,
  visibilitySchema,
} from "@/features/quick-actions/schemas/shared";

export const scriptureSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, "Give this reading a short title.")
      .max(140, "Keep the title under 140 characters."),
    bibleBook: z.string().trim().min(1, "Choose a Bible book.").max(40),
    passage: z
      .string()
      .trim()
      .min(1, "Enter a chapter or passage reference (e.g. 90:1–12).")
      .max(100),
    readingDate: requiredDate("Choose a reading date."),
    planName: z.string().trim().max(140),
    ownership: ownershipSchema,
    notes: z.string().trim().max(10000),
    visibility: visibilitySchema,
  })
  .superRefine((v, ctx) => refineOwnershipVisibility(v, ctx));

export type ScriptureValues = z.input<typeof scriptureSchema>;
