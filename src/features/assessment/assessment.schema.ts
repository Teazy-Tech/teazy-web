import { z } from "zod";

export const ASSESSMENT_TYPES = [
  { value: "essay", label: "Essay / creative writing" },
  { value: "theory", label: "Theory questions" },
  { value: "ca", label: "Continuous assessment (CA)" },
  { value: "homework", label: "Homework" },
  { value: "classwork", label: "Classwork" },
  { value: "mid-term", label: "Mid-term examination" },
  { value: "end-of-term", label: "End-of-term examination" },
  { value: "practical", label: "Practical report" },
  { value: "project", label: "Project" },
  { value: "mixed", label: "Mixed examination script" },
] as const;

export const MARKING_STYLES = [
  { value: "standard", label: "Standard" },
  { value: "strict", label: "Strict" },
  { value: "lenient", label: "Lenient" },
] as const;

/** Pages of one script: photos or a PDF. */
export const MAX_SCRIPT_PAGES = 10;

const required = (message: string) => z.string().trim().min(1, message);

/** The script to mark. Mirrors `POST /assessments` once AI-13 / AI-14 publish it. */
export const assessmentSchema = z.object({
  curriculumId: required("Choose a curriculum"),
  classLevel: required("Choose a class"),
  subjectId: required("Choose a subject"),
  assessmentType: z.enum(ASSESSMENT_TYPES.map((t) => t.value) as [string, ...string[]]),
  markingStyle: z.enum(MARKING_STYLES.map((m) => m.value) as [string, ...string[]]),
  questionPaper: z.string().trim().max(10000, "Keep the question paper under 10,000 characters"),
  markingScheme: z.string().trim().max(10000, "Keep the marking scheme under 10,000 characters"),
  pages: z
    .array(z.instanceof(File))
    .min(1, "Add at least one page of the script")
    .max(MAX_SCRIPT_PAGES, `Add at most ${MAX_SCRIPT_PAGES} pages`),
});

export type AssessmentFormValues = z.input<typeof assessmentSchema>;

export const ASSESSMENT_INITIAL_VALUES: AssessmentFormValues = {
  curriculumId: "",
  classLevel: "",
  subjectId: "",
  assessmentType: "essay",
  markingStyle: "standard",
  questionPaper: "",
  markingScheme: "",
  pages: [],
};
