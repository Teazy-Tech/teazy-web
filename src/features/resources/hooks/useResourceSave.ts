"use client";

import { useAutosave } from "@/lib/autosave/useAutosave";
import { useUpdateResourceMutation } from "@/store/generated/api";

/** Saves the teacher's edits with `PATCH /resources/:id`, the whole resource each time (see `useAutosave`). */
export function useResourceSave(resourceId: string) {
  const [update] = useUpdateResourceMutation();
  return useAutosave((content: Record<string, unknown>) =>
    update({ id: resourceId, updateResourceBody: { content } }).unwrap(),
  );
}
