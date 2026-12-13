"use client";

import { useAutosave } from "@/lib/autosave/useAutosave";
import { useUpdateLessonMutation } from "@/store/generated/api";

/** Saves the teacher's edits to a lesson with `PATCH /lessons/:id` (see `useAutosave`). */
export function useLessonSave(lessonId: string) {
  const [update] = useUpdateLessonMutation();
  return useAutosave((content: string) =>
    update({ id: lessonId, updateLessonBody: { content } }).unwrap(),
  );
}
