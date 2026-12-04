"use client";

import { useMemo } from "react";
import type { Curriculum } from "@/lib/curriculum";
import { useListCurriculaQuery, type Curriculum as ApiCurriculum } from "@/store/generated/api";

/**
 * Curricula for `TeachingContextFields`, from `GET /curricula` (API-06).
 *
 * The API sends `{ id, name, classLevels, subjects: string[] }`; the form
 * needs the richer `Curriculum` in `lib/curriculum.ts`. Until API-06 adds the
 * class wording and subject levels, they are derived here, in one place.
 * While the endpoint isn't live the list is empty.
 */
export function useCurricula(): { curricula: readonly Curriculum[]; isLoading: boolean } {
  const { data, isLoading } = useListCurriculaQuery();
  const curricula = useMemo(() => (data?.data ?? []).map(toCurriculum), [data]);
  return { curricula, isLoading };
}

export function toCurriculum(api: ApiCurriculum): Curriculum {
  return {
    id: api.id,
    label: api.name,
    country: "",
    classTerm: api.classLevels.some((c) => /^grade\b/i.test(c)) ? "Grade" : "Class",
    classes: api.classLevels,
    subjects: api.subjects.map((label) => ({
      id: label
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, ""),
      label,
    })),
  };
}
