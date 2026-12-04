import type { SupabaseClient } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "@/lib/env";

export const NOT_CONFIGURED_MESSAGE =
  "Sign-in isn't set up in this environment yet (Supabase keys are missing from .env.local).";

/**
 * The browser auth client, or null when this environment has no Supabase keys.
 * supabase-js (about 66 KB compressed) is loaded on first use, when the teacher
 * submits a form or presses a button, so it never counts towards first load.
 */
export async function authClient(): Promise<SupabaseClient | null> {
  if (!isSupabaseConfigured()) return null;
  const { getBrowserSupabase } = await import("@/lib/supabase/client");
  return getBrowserSupabase();
}

/** Absolute URL of the OAuth / email-link callback, continuing to `next`. */
export function callbackUrl(next: string): string {
  return `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;
}
