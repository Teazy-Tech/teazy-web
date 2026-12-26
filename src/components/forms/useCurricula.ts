"use client";

import { useMemo } from "react";
import type { Curriculum } from "@/lib/curriculum";
import { useListCurriculaQuery, type Curriculum as ApiCurriculum } from "@/store/generated/api";

/**
 * Curricula for `TeachingContextFields`, from `GET /curricula` (API-06).
 *
 * The API sends the class wording, the subjects for each class and the
 * country; the form wants them as the `Curriculum` in `lib/curriculum.ts`.
 * While the endpoint isn't live the list is empty.
 */
export function useCurricula(): { curricula: readonly Curriculum[]; isLoading: boolean } {
  const { data, isLoading } = useListCurriculaQuery();
  const curricula = useMemo(() => (data?.data ?? []).map(toCurriculum), [data]);
  return { curricula, isLoading };
}

/**
 * The fields API-06 added. They are always sent now, but the website can be
 * deployed before the API, so an older answer without them still works: the
 * wording is guessed from the class names and every subject is offered.
 */
type Details = Partial<
  Pick<ApiCurriculum, "country" | "flag" | "terminology" | "subjectsByClassLevel">
>;

const subjectId = (label: string) =>
  label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export function toCurriculum(api: Omit<ApiCurriculum, keyof Details> & Details): Curriculum {
  const byClass = api.subjectsByClassLevel;
  return {
    id: api.id,
    label: api.name,
    country: api.country ?? "",
    classTerm:
      api.terminology?.class ??
      (api.classLevels.some((c) => /^grade\b/i.test(c)) ? "Grade" : "Class"),
    classes: api.classLevels,
    subjects: api.subjects.map((label) => ({ id: subjectId(label), label })),
    subjectsByClass: byClass
      ? Object.fromEntries(
          Object.entries(byClass).map(([classLevel, names]) => [classLevel, names.map(subjectId)]),
        )
      : undefined,
  };
}
