import { findCurriculum, type Curriculum } from "@/lib/curriculum";
import type { CreateResourceBody, Resource } from "@/store/generated/api";
import { ASSIGNMENT_TYPES, type ResourceFormValues, type ResourceKind } from "./resources.schema";

/** What the form's choices say in the `details` text, since the API has no field for them. */
function choiceDetails(kind: ResourceKind, values: ResourceFormValues): string[] {
  if (kind === "worksheet") return [`Number of questions: ${values.questionCount}.`];
  if (kind === "slides") return [`Number of slides: ${values.slideCount}.`];
  const type = ASSIGNMENT_TYPES.find((t) => t.value === values.assignmentType)?.label;
  return [
    `Assignment type: ${type ?? values.assignmentType}.`,
    `${values.levels} performance levels.`,
  ];
}

/**
 * The form's values as `POST /resources` wants them (AI-12). The API takes the
 * curriculum's subject and the class by name, while the form holds ids. It has
 * no field for the number of questions, slides or levels, so those choices go
 * in `details` as plain sentences, with whatever the teacher typed after them.
 */
export function toCreateResourceBody(
  kind: ResourceKind,
  values: ResourceFormValues,
  curricula: readonly Curriculum[],
): CreateResourceBody {
  const curriculum = findCurriculum(curricula, values.curriculumId);
  const subject = curriculum?.subjects.find((s) => s.id === values.subjectId);
  const details = [...choiceDetails(kind, values), values.details.trim()].filter(Boolean).join(" ");
  return {
    kind,
    topic: values.topic.trim(),
    subject: subject?.label ?? values.subjectId,
    level: values.classLevel,
    details: details || undefined,
  };
}

/** One line under the title, e.g. "Mathematics · JSS 1". */
export function resourceSubtitle(resource: Pick<Resource, "metadata">) {
  return [resource.metadata.subject, resource.metadata.level].filter(Boolean).join(" · ");
}
