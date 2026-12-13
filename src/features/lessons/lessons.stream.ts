import { env } from "@/lib/env";
import { readSse } from "@/lib/sse";
import { getAccessToken, refreshAccessToken } from "@/lib/supabase/token";
import { toApiError, type ApiError } from "@/store/apiError";
import type { CreateLessonBody, Lesson } from "@/store/generated/api";

const networkError = (): ApiError => ({ status: null, code: "NETWORK_ERROR", message: null });

/** The JSON a `delta` / `done` / `error` event carries, or null if it isn't JSON. */
function parse(data: string): unknown {
  try {
    return JSON.parse(data);
  } catch {
    return null;
  }
}

async function post(
  body: CreateLessonBody,
  signal: AbortSignal | undefined,
  token: string | null,
  idempotencyKey: string,
) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "text/event-stream",
    "Idempotency-Key": idempotencyKey,
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  try {
    return await fetch(`${env.NEXT_PUBLIC_API_URL}/lessons`, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw networkError();
  }
}

/**
 * Generates a lesson note with `POST /lessons` and reads the answer as it
 * streams (AI-10). `onText` gets each new piece of text; the promise settles
 * with the saved lesson, or throws an `ApiError`:
 *
 * - A failure before any text (quota, validation, provider down) is a normal
 *   JSON error response.
 * - A failure after text started arrives as an `error` event.
 * - A connection that drops before `done` is a NETWORK_ERROR, because the
 *   lesson was never saved.
 *
 * It uses the same token handling as `baseApi` (one refresh on a 401) but
 * doesn't retry: a retry would start a second generation.
 */
export async function streamLesson(
  body: CreateLessonBody,
  { onText, signal }: { onText: (text: string) => void; signal?: AbortSignal },
): Promise<Lesson> {
  // One key for the whole attempt, including the retry after a refreshed token, so the
  // server can recognise the second request as the same generation.
  const idempotencyKey = crypto.randomUUID();
  let token = await getAccessToken();
  let response = await post(body, signal, token, idempotencyKey);
  if (response.status === 401 && token) {
    token = await refreshAccessToken();
    if (token) response = await post(body, signal, token, idempotencyKey);
  }

  if (!response.ok) {
    const data: unknown = await response.json().catch(() => null);
    throw toApiError({ status: response.status, data });
  }
  if (!response.body) throw networkError();

  try {
    for await (const { event, data } of readSse(response.body)) {
      const payload = parse(data) as Record<string, unknown> | null;
      if (event === "delta" && typeof payload?.text === "string") onText(payload.text);
      if (event === "done" && payload?.data) return payload.data as Lesson;
      if (event === "error") throw { ...toApiError({ status: 500, data: payload }), status: null };
    }
  } catch (error) {
    if (signal?.aborted) throw error;
    // An `error` event is already an ApiError; a broken read is a dropped connection.
    throw typeof error === "object" && error !== null && "code" in error ? error : networkError();
  }
  throw networkError();
}
