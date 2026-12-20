"use client";

import { useEffect } from "react";
import { api } from "@/store/generated/api";
import { useSession } from "@/store/hooks";

const ONE_HOUR_S = 60 * 60;
const FIVE_MINUTES_S = 5 * 60;

/**
 * Starts the requests nearly every signed-in page needs as soon as the app
 * area loads, so the tool forms, profile and usage panel open with their data
 * already in the cache. Renders nothing. Prefetch skips any answer that is
 * already fresh, and a failure here is silent: the page that needs the data
 * asks again and shows its own error.
 */
export function AppDataPrefetch() {
  const { signedIn } = useSession();
  const prefetchCurricula = api.usePrefetch("listCurricula");
  const prefetchMe = api.usePrefetch("getMe");
  const prefetchUsage = api.usePrefetch("getUsage");

  useEffect(() => {
    prefetchCurricula(undefined, { ifOlderThan: ONE_HOUR_S });
  }, [prefetchCurricula]);

  useEffect(() => {
    if (!signedIn) return;
    prefetchMe(undefined, { ifOlderThan: FIVE_MINUTES_S });
    prefetchUsage(undefined, { ifOlderThan: FIVE_MINUTES_S });
  }, [signedIn, prefetchMe, prefetchUsage]);

  return null;
}
