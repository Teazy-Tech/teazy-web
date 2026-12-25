import { findCurriculum, type Curriculum } from "@/lib/curriculum";
import type { AssessmentPageUploadBody, CreateAssessmentBody } from "@/store/generated/api";
import { ASSESSMENT_TYPES, type AssessmentFormValues } from "./assessment.schema";

const optional = (text: string) => text.trim() || undefined;

type SubjectProfile = NonNullable<CreateAssessmentBody["subjectProfile"]>;

/** Which marking guidance suits a subject. Anything unrecognised is marked as "general". */
const PROFILES: [RegExp, SubjectProfile][] = [
  [/math|arithmetic|algebra|geometry|calculus|statistics/i, "math"],
  [/physics|chemistry|biology|science|agric|engineering|technology|computer|ict/i, "sciences"],
  [/literature/i, "literature"],
  [/english|language arts|composition/i, "english"],
  [/geography/i, "geography"],
  [/history|government|civic|social stud/i, "history"],
  [/french|arabic|yoruba|igbo|hausa|swahili|twi|kiswahili/i, "languages"],
  [/religio|christian|islam|crs|irs/i, "religious"],
];

export function subjectProfileFor(subject: string): SubjectProfile {
  return PROFILES.find(([pattern]) => pattern.test(subject))?.[1] ?? "general";
}

/**
 * The form's values as `POST /assessments` wants them (AI-14). The API takes
 * the curriculum and subject by name, so both are looked up in the curricula
 * the form was filled from.
 */
export function toCreateAssessmentBody(
  values: AssessmentFormValues,
  curricula: readonly Curriculum[],
): CreateAssessmentBody {
  const curriculum = findCurriculum(curricula, values.curriculumId);
  const subject =
    curriculum?.subjects.find((s) => s.id === values.subjectId)?.label ?? values.subjectId;
  return {
    subject,
    classLevel: values.classLevel,
    curriculum: curriculum?.label,
    subjectProfile: subjectProfileFor(subject),
    assessmentType: ASSESSMENT_TYPES.find((t) => t.value === values.assessmentType)?.label,
    markingStyle: values.markingStyle as CreateAssessmentBody["markingStyle"],
    questionPaper: optional(values.questionPaper),
    markingScheme: optional(values.markingScheme),
  };
}

/**
 * A page as the API wants it: one file in a multipart form. The generated hook
 * types the body as `{ file: Blob }`, but the base query sends a `FormData`
 * as it is, so that is what is passed.
 */
export function pageUpload(file: File): AssessmentPageUploadBody {
  const form = new FormData();
  form.append("file", file, file.name);
  return form as unknown as AssessmentPageUploadBody;
}
