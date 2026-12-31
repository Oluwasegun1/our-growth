import { z } from "zod";
import {
  currencyEnum,
  optionalDate,
  optionalUuid,
  visibilitySchema,
} from "@/features/quick-actions/schemas/shared";

export const academicApplicationSchema = z.object({
  institution: z
    .string()
    .trim()
    .min(2, "Enter the university or institution name.")
    .max(200),
  programme: z
    .string()
    .trim()
    .min(2, "Enter the programme or course name.")
    .max(200),
  degreeType: z.enum([
    "bachelor",
    "master",
    "phd",
    "diploma",
    "certificate",
    "other",
  ]),
  country: z.string().trim().max(100),
  deadline: optionalDate,
  tuitionEstimate: z
    .string()
    .refine(
      (v) => v === "" || (Number.isFinite(Number(v)) && Number(v) >= 0),
      "Enter zero or a positive amount.",
    ),
  tuitionCurrency: currencyEnum,
  fundingOpportunity: z.string().trim().max(300),
  status: z.enum([
    "researching",
    "preparing",
    "submitted",
    "interview",
    "offer",
    "accepted",
    "declined",
    "rejected",
  ]),
  documentsRequired: z.array(z.string().max(140)),
  notes: z.string().trim().max(10000),
  goalId: optionalUuid,
  visibility: visibilitySchema,
});

export type AcademicApplicationValues = z.input<
  typeof academicApplicationSchema
>;
