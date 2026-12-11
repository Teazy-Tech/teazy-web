import { z } from "zod";

const required = (message: string) => z.string().trim().min(1, message);

/** The simplification request. Mirrors `POST /simplifications` once AI-16 publishes it. */
export const simplifierSchema = z.object({
  curriculumId: required("Choose a curriculum"),
  classLevel: required("Choose the class who will read it"),
  text: required("Paste the passage to simplify")
    .min(40, "Paste at least a few sentences")
    .max(8000, "Keep the passage under 8,000 characters"),
});

export type SimplifierFormValues = z.input<typeof simplifierSchema>;

export const SIMPLIFIER_INITIAL_VALUES: SimplifierFormValues = {
  curriculumId: "",
  classLevel: "",
  text: "",
};
