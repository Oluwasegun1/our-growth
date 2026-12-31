import { z } from "zod";
import {
  currencyEnum,
  optionalDate,
  optionalPositiveNumber,
  optionalWholeNumber,
} from "@/features/quick-actions/schemas/shared";

export const weddingSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Give your wedding plan a name.")
    .max(140),
  weddingDate: optionalDate,
  weddingType: z.enum(["traditional", "church", "civil", "other"]),
  estimatedBudget: optionalPositiveNumber,
  currency: currencyEnum,
  location: z.string().trim().max(200),
  expectedGuests: optionalWholeNumber,
  description: z.string().trim().max(2000),
});

export type WeddingValues = z.input<typeof weddingSchema>;
