import { findCurriculum, type Curriculum } from "@/lib/curriculum";
import type { CreateLessonBody, Lesson } from "@/store/generated/api";
import { TEACHING_STYLES, type LessonFormValues } from "./lessons.schema";

const optional = (text: string) => text.trim() || undefined;

/**
 * The form's values as `POST /lessons` wants them (AI-10). The API takes the
 * curriculum and subject by name, while the form holds their ids, so both are
 * looked up in the curricula the form was filled from. The teaching style is
 * sent as its label ("Activity-based"), the way the prompt reads it.
 */
export function toCreateLessonBody(
  values: LessonFormValues,
  curricula: readonly Curriculum[],
): CreateLessonBody {
  const curriculum = findCurriculum(curricula, values.curriculumId);
  const subject = curriculum?.subjects.find((s) => s.id === values.subjectId);
  return {
    environment: "classroom",
    curriculum: curriculum?.label ?? values.curriculumId,
    classLevel: values.classLevel,
    subject: subject?.label ?? values.subjectId,
    topic: values.topic.trim(),
    duration: values.duration,
    teachingStyle: TEACHING_STYLES.find((s) => s.value === values.teachingStyle)?.label,
    language: values.language,
    objectives: optional(values.objectives),
    additionalInstructions: optional(values.instructions),
  };
}

/** One line under the lesson title, e.g. "Basic Science · JSS 1 · Nigeria (NERDC)". */
export function lessonSubtitle(lesson: Pick<Lesson, "subject" | "classLevel" | "curriculum">) {
  return [lesson.subject, lesson.classLevel, lesson.curriculum].filter(Boolean).join(" · ");
}
