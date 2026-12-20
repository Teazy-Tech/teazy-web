"use client";

import { useEffect, useState } from "react";
import { useAppSelector } from "@/store/hooks";

/** A request this slow usually means the server is starting up after being idle. */
export const SLOW_REQUEST_MS = 4000;

/**
 * Tells the teacher the page isn't broken when a request takes longer than
 * {@link SLOW_REQUEST_MS}. The API's host puts it to sleep when idle, and the
 * first request after that can take up to a minute. The notice goes away as
 * soon as nothing is waiting.
 */
export function ServerWakingNotice() {
  const waiting = useAppSelector((state) =>
    Object.values(state.api.queries).some((query) => query?.status === "pending"),
  );
  return waiting ? <SlowRequestTimer /> : null;
}

/** Mounted only while a request is pending, so leaving it resets the timer. */
function SlowRequestTimer() {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), SLOW_REQUEST_MS);
    return () => clearTimeout(timer);
  }, []);

  if (!slow) return null;
  return (
    <p
      role="status"
      className="bg-card text-muted-foreground fixed inset-x-4 bottom-20 z-40 mx-auto max-w-md rounded-lg border p-3 text-center text-sm shadow-md md:bottom-6 print:hidden"
    >
      Still connecting to Teazy. This can take up to a minute when it hasn&apos;t been used for a
      while. Nothing is lost.
    </p>
  );
}
