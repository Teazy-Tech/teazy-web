import { z } from "zod";

export type ResourceKind = "worksheet" | "slides" | "rubric";

export const WORKSHEET_QUESTION_COUNTS = ["5", "10", "15", "20"] as const;
export const SLIDE_COUNTS = ["5", "8", "10", "12", "15"] as const;
export const RUBRIC_LEVELS = ["3", "4", "5"] as const;
export const ASSIGNMENT_TYPES = [
  { value: "essay", label: "Essay" },
  { value: "project", label: "Project" },
  { value: "presentation", label: "Presentation" },
  { value: "practical", label: "Practical" },
  { value: "other", label: "Other" },
] as const;

const required = (message: string) => z.string().trim().min(1, message);

const base = {
  curriculumId: required("Choose a curriculum"),
  classLevel: required("Choose a class"),
  subjectId: required("Choose a subject"),
  details: z.string().trim().max(3000, "Keep the details under 3,000 characters"),
};

/** The resource requests; `resources.request.ts` turns them into `POST /resources` (AI-12). */
export const worksheetSchema = z.object({
  ...base,
  topic: required("Enter the worksheet topic").max(300, "Keep the topic under 300 characters"),
  questionCount: z.enum(WORKSHEET_QUESTION_COUNTS),
});

export const slidesSchema = z.object({
  ...base,
  topic: required("Enter the presentation topic").max(300, "Keep the topic under 300 characters"),
  slideCount: z.enum(SLIDE_COUNTS),
});

export const rubricSchema = z.object({
  ...base,
  topic: required("Describe the assignment").max(300, "Keep the description under 300 characters"),
  assignmentType: z.enum(ASSIGNMENT_TYPES.map((t) => t.value) as [string, ...string[]]),
  levels: z.enum(RUBRIC_LEVELS),
});

const baseValues = { curriculumId: "", classLevel: "", subjectId: "", topic: "", details: "" };

export const RESOURCE_INITIAL_VALUES = {
  worksheet: { ...baseValues, questionCount: "10" },
  slides: { ...baseValues, slideCount: "10" },
  rubric: { ...baseValues, assignmentType: "essay", levels: "4" },
} satisfies {
  worksheet: z.input<typeof worksheetSchema>;
  slides: z.input<typeof slidesSchema>;
  rubric: z.input<typeof rubricSchema>;
};

/** What the form hands over: every field as text, as the form kit holds them. */
export type ResourceFormValues = Record<string, string>;
