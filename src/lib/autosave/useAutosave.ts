"use client";

import { useCallback, useEffect, useRef, useState } from "react";
export type SaveStatus = "idle" | "saving" | "saved" | "error";

const DEFAULT_DELAY_MS = 1000;

/**
 * Saves a teacher's edits a moment after they stop typing, and reports the
 * status for the toolbar's "Saved" (used by lessons and resources).
 *
 * - Saves never overlap: one request runs at a time and, when it finishes, the
 *   latest edit is sent next, so an older edit can never land after a newer one.
 * - A failed save keeps the edit, so `retry` (and leaving the page) sends it again.
 * - `flush` saves at once (leaving edit mode). Edits still waiting are sent when
 *   the component unmounts and when the tab is hidden or closed (best effort).
 *
 * `save` must throw when the save fails.
 */
export function useAutosave<T>(save: (content: T) => Promise<unknown>, delayMs = DEFAULT_DELAY_MS) {
  const [status, setStatus] = useState<SaveStatus>("idle");
  const pending = useRef<{ value: T } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const running = useRef<Promise<void> | null>(null);
  const saveRef = useRef(save);
  useEffect(() => {
    saveRef.current = save;
  });

  const drain = useCallback((): Promise<void> => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    if (running.current) return running.current;
    const loop = (async () => {
      while (pending.current) {
        const item = pending.current;
        setStatus("saving");
        try {
          await saveRef.current(item.value);
        } catch {
          setStatus("error");
          return;
        }
        if (pending.current === item) pending.current = null;
      }
      setStatus("saved");
    })();
    const tracked = loop.finally(() => {
      running.current = null;
    });
    running.current = tracked;
    return tracked;
  }, []);

  const queue = useCallback(
    (value: T) => {
      pending.current = { value };
      setStatus("saving");
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => void drain(), delayMs);
    },
    [drain, delayMs],
  );

  useEffect(() => {
    const leave = () => {
      if (pending.current) void drain();
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") leave();
    };
    window.addEventListener("pagehide", leave);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pagehide", leave);
      document.removeEventListener("visibilitychange", onVisibility);
      leave();
    };
  }, [drain]);

  return { status, queue, flush: drain, retry: drain };
}
