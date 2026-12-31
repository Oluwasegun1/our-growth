import { z } from "zod";

export const TIMEZONE_OPTIONS = [
  "Africa/Lagos",
  "Europe/London",
  "Europe/Berlin",
  "America/New_York",
  "America/Chicago",
  "America/Los_Angeles",
  "Asia/Dubai",
  "Asia/Singapore",
  "UTC",
] as const;

export const signInSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters long."),
});

export const signUpSchema = z
  .object({
    displayName: z
      .string()
      .trim()
      .min(2, "Please enter how you'd like to be addressed.")
      .max(60, "Name must be 60 characters or fewer."),
    email: z
      .string()
      .trim()
      .email("Please enter a valid email address."),
    password: z
      .string()
      .min(8, "Choose a password with at least 8 characters.")
      .max(128, "Password must be 128 characters or fewer."),
    confirmPassword: z
      .string()
      .min(1, "Please confirm your password."),
    timezone: z.string().min(1).optional().default("Africa/Lagos"),
    inviteCode: z.string().trim().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const acceptInvitationSchema = z.object({
  inviteCode: z
    .string()
    .trim()
    .min(6, "Please enter the invitation code from your partner."),
  email: z
    .string()
    .trim()
    .email("Please enter the invited email address."),
});

export const accountSetupSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, "Please enter how you'd like to be addressed.")
    .max(60, "Name must be 60 characters or fewer."),
  workspaceName: z
    .string()
    .trim()
    .min(2, "Give your shared notebook a name.")
    .max(80, "Notebook name must be 80 characters or fewer."),
  timezone: z.string().min(1, "Please choose a timezone."),
});

export const createInvitationSchema = z.object({
  invitedEmail: z
    .string()
    .trim()
    .email("Please enter your partner's valid email address."),
  personalNote: z
    .string()
    .trim()
    .max(500, "Keep the note under 500 characters.")
    .optional(),
});

export const updateProfileSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, "Please enter how you'd like to be addressed.")
    .max(60, "Name must be 60 characters or fewer."),
  timezone: z.string().min(1, "Please choose a timezone."),
  workspaceName: z
    .string()
    .trim()
    .min(2, "Give your shared notebook a name.")
    .max(80, "Notebook name must be 80 characters or fewer.")
    .optional(),
});

export type SignInValues = z.infer<typeof signInSchema>;
export type SignUpValues = z.infer<typeof signUpSchema>;
export type AcceptInvitationValues = z.infer<typeof acceptInvitationSchema>;
export type AccountSetupValues = z.infer<typeof accountSetupSchema>;
export type CreateInvitationValues = z.infer<typeof createInvitationSchema>;
export type UpdateProfileValues = z.infer<typeof updateProfileSchema>;
