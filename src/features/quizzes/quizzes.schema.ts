import { z } from "zod";

const required = (message: string) => z.string().trim().min(1, message);

/** `POST /quizzes` builds the quiz from lesson text; only the first 4,000 characters are used. */
export const LESSON_CONTENT_USED_CHARS = 4000;

/** Choices for the dropdowns; `POST /quizzes` defaults to 8 multiple-choice and 2 short-answer. */
export const MULTIPLE_CHOICE_COUNTS = ["5", "8", "10", "15", "20", "30"] as const;
export const SHORT_ANSWER_COUNTS = ["0", "2", "3", "5", "10", "15"] as const;

/**
 * The quiz request. Mirrors `POST /quizzes` (AI-11): the quiz is made from the
 * lesson text, so the lesson is required and the topic is only a label. The
 * teacher chooses how many multiple-choice and short-answer questions (the API
 * allows 1 to 30 and 0 to 15; the choices below are the usual sizes).
 */
export const quizSchema = z.object({
  curriculumId: required("Choose a curriculum"),
  classLevel: required("Choose a class"),
  subjectId: required("Choose a subject"),
  topic: z.string().trim().max(300, "Keep the topic under 300 characters"),
  multipleChoiceCount: z.enum(MULTIPLE_CHOICE_COUNTS),
  shortAnswerCount: z.enum(SHORT_ANSWER_COUNTS),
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
  multipleChoiceCount: "8",
  shortAnswerCount: "2",
  lessonContent: "",
};
