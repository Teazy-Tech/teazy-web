import { vi } from "vitest";
import type { Curriculum as ApiCurriculum } from "@/store/generated/api";

/**
 * Stubs `fetch` for RTK Query: each path (e.g. "/curricula") answers with its
 * JSON body; anything else gets the API's 501 envelope, like an endpoint that
 * isn't live yet. Pair with `vi.mock("@/lib/supabase/token", ...)` in the test.
 */
export function stubApi(routes: Record<string, { status?: number; body: unknown }> = {}) {
  const fetchMock = vi.fn(async (request: Request) => {
    const path = new URL(request.url).pathname.replace(/^\/api\/v1/, "");
    const route = routes[`${request.method} ${path}`] ?? routes[path];
    const status = route?.status ?? (route ? 200 : 501);
    const body = route?.body ?? {
      error: { code: "NOT_IMPLEMENTED", message: "This endpoint is not implemented yet." },
    };
    return new Response(JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json" },
    });
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

/** `GET /curricula` as the API sends it (API-06 contract). */
export const API_CURRICULA: ApiCurriculum[] = [
  {
    id: "nigeria-nerdc",
    name: "Nigeria (NERDC)",
    country: "Nigeria",
    flag: "🇳🇬",
    terminology: { exam: "WAEC", class: "Class" },
    classLevels: ["Primary 1", "JSS 1", "SS 1"],
    subjects: ["Mathematics", "Basic Science"],
    subjectsByClassLevel: {
      "Primary 1": ["Mathematics", "Basic Science"],
      "JSS 1": ["Mathematics", "Basic Science"],
      "SS 1": ["Mathematics"],
    },
  },
];

/** A teacher who last used Nigeria (NERDC) · JSS 1 · Basic Science; forms pre-fill from it. */
export const SAVED_TEACHING_CONTEXT = {
  curriculumId: "nigeria-nerdc",
  classLevel: "JSS 1",
  subjectIds: ["basic-science"],
};

export const TEACHER = { id: "u1", email: "teacher@example.com" };
