import { z } from "zod";

export const LESSON_DURATIONS = ["30 minutes", "40 minutes", "60 minutes", "80 minutes"] as const;

export const TEACHING_STYLES = [
  { value: "interactive", label: "Interactive" },
  { value: "activity", label: "Activity-based" },
  { value: "direct", label: "Direct instruction" },
  { value: "storytelling", label: "Storytelling" },
] as const;

export const LANGUAGES = ["English", "French"] as const;

const required = (message: string) => z.string().trim().min(1, message);

/** The lesson note request. Mirrors `POST /lessons` once AI-10 publishes it. */
export const lessonSchema = z.object({
  curriculumId: required("Choose a curriculum"),
  classLevel: required("Choose a class"),
  subjectId: required("Choose a subject"),
  topic: required("Enter the lesson topic").max(200, "Keep the topic under 200 characters"),
  duration: z.enum(LESSON_DURATIONS),
  teachingStyle: z.enum(TEACHING_STYLES.map((s) => s.value) as [string, ...string[]]),
  language: z.enum(LANGUAGES),
  objectives: z.string().trim().max(1000, "Keep the objectives under 1,000 characters"),
  instructions: z.string().trim().max(1000, "Keep the instructions under 1,000 characters"),
});

export type LessonFormValues = z.input<typeof lessonSchema>;

export const LESSON_INITIAL_VALUES: LessonFormValues = {
  curriculumId: "",
  classLevel: "",
  subjectId: "",
  topic: "",
  duration: "40 minutes",
  teachingStyle: "interactive",
  language: "English",
  objectives: "",
  instructions: "",
};
