import { z } from "zod";

/** Mirrors `UpdateProfileBody` in the API contract (`PATCH /me`). */
export const profileSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(1, "Enter the name you'd like to use")
    .max(100, "Keep your name under 100 characters"),
});

export type ProfileFormValues = z.input<typeof profileSchema>;
