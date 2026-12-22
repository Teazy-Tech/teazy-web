import { findCurriculum, type Curriculum } from "@/lib/curriculum";
import type { CreateQuizBody, Quiz } from "@/store/generated/api";
import type { QuizFormValues } from "./quizzes.schema";

const optional = (text: string) => text.trim() || undefined;

/**
 * The form's values as `POST /quizzes` wants them (AI-11). The API takes the
 * curriculum and subject by name, while the form holds their ids, so both are
 * looked up in the curricula the form was filled from.
 */
export function toCreateQuizBody(
  values: QuizFormValues,
  curricula: readonly Curriculum[],
): CreateQuizBody {
  const curriculum = findCurriculum(curricula, values.curriculumId);
  const subject = curriculum?.subjects.find((s) => s.id === values.subjectId);
  return {
    lessonContent: values.lessonContent.trim(),
    curriculum: curriculum?.label ?? values.curriculumId,
    classLevel: values.classLevel,
    subject: subject?.label ?? values.subjectId,
    topic: optional(values.topic),
    multipleChoiceCount: Number(values.multipleChoiceCount),
    shortAnswerCount: Number(values.shortAnswerCount),
  };
}

/** One line under the quiz title, e.g. "Basic Science · JSS 1 · Nigeria (NERDC)". */
export function quizSubtitle(quiz: Pick<Quiz, "subject" | "classLevel" | "curriculum">) {
  return [quiz.subject, quiz.classLevel, quiz.curriculum].filter(Boolean).join(" · ");
}
