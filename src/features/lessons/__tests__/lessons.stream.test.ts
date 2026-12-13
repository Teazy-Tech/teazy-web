import { afterEach, describe, expect, it, vi } from "vitest";
import { streamLesson } from "../lessons.stream";

vi.mock("@/lib/supabase/token", () => ({
  getAccessToken: vi.fn(async () => "token"),
  refreshAccessToken: vi.fn(async () => "fresh"),
}));

const body = { subject: "Basic Science", topic: "Photosynthesis" };
const lesson = { id: "11111111-1111-4111-8111-111111111111", title: "T", content: "# T" };

function sse(...chunks: string[]) {
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(encoder.encode(chunk));
      controller.close();
    },
  });
  return new Response(stream, { status: 200, headers: { "Content-Type": "text/event-stream" } });
}

const delta = (text: string) => `event: delta\ndata: ${JSON.stringify({ text })}\n\n`;
const done = `event: done\ndata: ${JSON.stringify({ data: lesson })}\n\n`;
const json = (status: number, code: string) =>
  new Response(JSON.stringify({ error: { code, message: "Plain message." } }), { status });

function stubFetch(...responses: Response[]) {
  const fetchMock = vi.fn();
  for (const r of responses) fetchMock.mockResolvedValueOnce(r);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => vi.unstubAllGlobals());

describe("streamLesson", () => {
  it("passes each piece of text on as it arrives, then returns the saved lesson", async () => {
    const fetchMock = stubFetch(sse(delta("# Photo"), delta("synthesis\n"), done));
    const seen: string[] = [];

    const result = await streamLesson(body, { onText: (t) => seen.push(t) });

    expect(seen).toEqual(["# Photo", "synthesis\n"]);
    expect(result).toEqual(lesson);
    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toMatch(/\/lessons$/);
    expect(init.headers).toMatchObject({
      Authorization: "Bearer token",
      Accept: "text/event-stream",
    });
    expect(init.headers["Idempotency-Key"]).toBeTruthy();
    expect(JSON.parse(init.body)).toEqual(body);
  });

  it("throws the API's error when generation is refused before any text (quota)", async () => {
    stubFetch(json(429, "QUOTA_EXCEEDED"));
    await expect(streamLesson(body, { onText: vi.fn() })).rejects.toMatchObject({
      status: 429,
      code: "QUOTA_EXCEEDED",
      message: "Plain message.",
    });
  });

  it("throws an error event that arrives after text has started", async () => {
    stubFetch(
      sse(
        delta("Part of a lesson"),
        'event: error\ndata: {"error":{"code":"PROVIDER_UNAVAILABLE","message":"Busy."}}\n\n',
      ),
    );
    await expect(streamLesson(body, { onText: vi.fn() })).rejects.toMatchObject({
      code: "PROVIDER_UNAVAILABLE",
    });
  });

  it("treats a connection that ends before `done` as a network error, since nothing was saved", async () => {
    stubFetch(sse(delta("Half a les")));
    await expect(streamLesson(body, { onText: vi.fn() })).rejects.toMatchObject({
      code: "NETWORK_ERROR",
    });
  });

  it("treats a failed request as a network error", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    await expect(streamLesson(body, { onText: vi.fn() })).rejects.toMatchObject({
      code: "NETWORK_ERROR",
    });
  });

  it("refreshes the sign-in once on a 401 and tries again with the new token", async () => {
    const fetchMock = stubFetch(json(401, "UNAUTHENTICATED"), sse(delta("Hi"), done));
    await expect(streamLesson(body, { onText: vi.fn() })).resolves.toEqual(lesson);
    expect(fetchMock.mock.calls[1][1].headers.Authorization).toBe("Bearer fresh");
  });

  it("stops quietly when the teacher cancels", async () => {
    const controller = new AbortController();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        controller.abort();
        throw new DOMException("Aborted", "AbortError");
      }),
    );
    await expect(
      streamLesson(body, { onText: vi.fn(), signal: controller.signal }),
    ).rejects.toMatchObject({ name: "AbortError" });
  });
});
