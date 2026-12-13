import { z } from "zod";

const required = (message: string) => z.string().trim().min(1, message);

/** `POST /quizzes` builds the quiz from lesson text; only the first 4,000 characters are used. */
export const LESSON_CONTENT_USED_CHARS = 4000;

/**
 * The quiz request. Mirrors `POST /quizzes` (AI-11): the quiz is made from the
 * lesson text, so the lesson is required and the topic is only a label. The API
 * has no question count or type, so the form has none either.
 */
export const quizSchema = z.object({
  curriculumId: required("Choose a curriculum"),
  classLevel: required("Choose a class"),
  subjectId: required("Choose a subject"),
  topic: z.string().trim().max(300, "Keep the topic under 300 characters"),
  lessonContent: required("Paste the lesson notes to make the quiz from").max(
    100_000,
    "Keep the lesson notes under 100,000 characters",
  ),
});

export type QuizFormValues = z.input<typeof quizSchema>;

export const QUIZ_INITIAL_VALUES: QuizFormValues = {
  curriculumId: "",
  classLevel: "",
  subjectId: "",
  topic: "",
  lessonContent: "",
};
