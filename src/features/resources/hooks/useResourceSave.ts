"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { SaveStatus } from "@/components/layout";
import { useUpdateResourceMutation } from "@/store/generated/api";

const SAVE_DELAY_MS = 1000;

type Content = Record<string, unknown>;

/**
 * Saves the teacher's edits to a worksheet, slide deck or rubric with
 * `PATCH /resources/:id` (the whole edited resource), a moment after they stop
 * typing, and reports the status for the toolbar's "Saved". `flush` saves at
 * once (leaving edit mode); `retry` repeats a failed save. Edits still waiting
 * are sent when the page is left.
 */
export function useResourceSave(resourceId: string) {
  const [update] = useUpdateResourceMutation();
  const [status, setStatus] = useState<SaveStatus>("idle");
  const pending = useRef<Content | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const send = useCallback(async () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    const content = pending.current;
    if (content === null) return;
    setStatus("saving");
    try {
      await update({ id: resourceId, updateResourceBody: { content } }).unwrap();
      if (pending.current === content) pending.current = null;
      setStatus(pending.current === null ? "saved" : "saving");
    } catch {
      setStatus("error");
    }
  }, [resourceId, update]);

  const queue = useCallback(
    (content: Content) => {
      pending.current = content;
      setStatus("saving");
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => void send(), SAVE_DELAY_MS);
    },
    [send],
  );

  useEffect(
    () => () => {
      if (timer.current) void send();
    },
    [send],
  );

  return { status, queue, flush: send, retry: send };
}
