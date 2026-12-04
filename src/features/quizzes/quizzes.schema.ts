import { z } from "zod";

export const QUESTION_COUNTS = ["5", "10", "15", "20"] as const;

export const QUESTION_TYPES = [
  { value: "mixed", label: "Mixed" },
  { value: "multiple-choice", label: "Multiple choice only" },
  { value: "short-answer", label: "Short answer only" },
] as const;

const required = (message: string) => z.string().trim().min(1, message);

/** The quiz request. Mirrors `POST /quizzes` once AI-11 publishes it. */
export const quizSchema = z.object({
  curriculumId: required("Choose a curriculum"),
  classLevel: required("Choose a class"),
  subjectId: required("Choose a subject"),
  topic: required("Enter the quiz topic").max(200, "Keep the topic under 200 characters"),
  questionCount: z.enum(QUESTION_COUNTS),
  questionType: z.enum(QUESTION_TYPES.map((t) => t.value) as [string, ...string[]]),
  notes: z.string().trim().max(5000, "Keep the notes under 5,000 characters"),
});

export type QuizFormValues = z.input<typeof quizSchema>;

export const QUIZ_INITIAL_VALUES: QuizFormValues = {
  curriculumId: "",
  classLevel: "",
  subjectId: "",
  topic: "",
  questionCount: "10",
  questionType: "mixed",
  notes: "",
};
