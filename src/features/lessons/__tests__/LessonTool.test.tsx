import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { API_CURRICULA, SAVED_TEACHING_CONTEXT, TEACHER } from "@/test/api";
import { renderWithStore } from "@/test/render";
import { LessonTool } from "..";

const router = vi.hoisted(() => ({ replace: vi.fn() }));
const search = vi.hoisted(() => ({ params: new URLSearchParams() }));
vi.mock("next/navigation", () => ({
  usePathname: () => "/lessons",
  useRouter: () => router,
  useSearchParams: () => search.params,
}));
vi.mock("@/lib/supabase/token", () => ({
  getAccessToken: vi.fn(async () => "token"),
  refreshAccessToken: vi.fn(async () => null),
}));

const lesson = {
  id: "11111111-1111-4111-8111-111111111111",
  title: "Basic Science: Photosynthesis",
  curriculum: "Nigeria (NERDC)",
  subject: "Basic Science",
  classLevel: "JSS 1",
  topic: "Photosynthesis",
  language: "English",
  content: "# Photosynthesis\n\nPlants make **food** from light.\n\n- Sunlight\n- Water",
  createdAt: "2026-12-14T08:00:00.000Z",
  updatedAt: "2026-12-14T08:00:00.000Z",
};

const encoder = new TextEncoder();
function stream(...events: string[]) {
  return new Response(
    new ReadableStream<Uint8Array>({
      start(controller) {
        for (const event of events) controller.enqueue(encoder.encode(event));
        controller.close();
      },
    }),
    { status: 200, headers: { "Content-Type": "text/event-stream" } },
  );
}
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

/** Answers each API call by method and path; records what was sent. */
function stubFetch(handlers: Record<string, () => Response>) {
  const calls: { key: string; body: unknown }[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: Request | string, init?: RequestInit) => {
      const request = input instanceof Request ? input : null;
      const method = (request?.method ?? init?.method ?? "GET").toUpperCase();
      const path = new URL(request?.url ?? String(input)).pathname.replace(/^\/api\/v1/, "");
      const key = `${method} ${path}`;
      const raw = request ? await request.clone().text() : String(init?.body ?? "");
      calls.push({ key, body: raw ? JSON.parse(raw) : undefined });
      return (handlers[key] ?? (() => json(501, { error: { code: "NOT_IMPLEMENTED" } })))();
    }),
  );
  return calls;
}

const curricula = () => json(200, { data: API_CURRICULA });

function setup() {
  return renderWithStore(<LessonTool />, {
    preloadedState: {
      session: { status: "signedIn", user: TEACHER },
      teachingContext: SAVED_TEACHING_CONTEXT,
    },
  });
}

async function createLesson() {
  const user = userEvent.setup();
  await waitFor(() =>
    expect(screen.getByRole("combobox", { name: /curriculum/i })).toHaveValue("nigeria-nerdc"),
  );
  await waitFor(() =>
    expect(screen.getByRole("combobox", { name: /class/i })).toHaveValue("JSS 1"),
  );
  await user.type(screen.getByRole("textbox", { name: /topic/i }), "Photosynthesis");
  await user.click(screen.getByRole("button", { name: "Create lesson note" }));
  return user;
}

beforeEach(() => {
  router.replace.mockReset();
  search.params = new URLSearchParams();
});

describe("LessonTool", () => {
  it("streams a lesson, saves its id in the address, and shows the toolbar", async () => {
    const calls = stubFetch({
      "GET /curricula": curricula,
      "POST /lessons": () =>
        stream(
          'event: delta\ndata: {"text":"# Photosynthesis\\n\\n"}\n\n',
          'event: delta\ndata: {"text":"Plants make **food** from light."}\n\n',
          `event: done\ndata: ${JSON.stringify({ data: lesson })}\n\n`,
        ),
    });
    setup();
    await createLesson();

    const output = await screen.findByRole("region", { name: lesson.title });
    expect(within(output).getByText("food")).toBeInTheDocument();
    expect(within(output).getByRole("group", { name: "Lesson actions" })).toBeInTheDocument();
    expect(router.replace).toHaveBeenCalledWith(`/lessons?id=${lesson.id}`, { scroll: false });
    const post = calls.find((c) => c.key === "POST /lessons");
    expect(post?.body).toMatchObject({
      curriculum: "Nigeria (NERDC)",
      subject: "Basic Science",
      classLevel: "JSS 1",
      topic: "Photosynthesis",
    });
  });

  it("saves the teacher's edit and says Saved", async () => {
    const calls = stubFetch({
      "GET /curricula": curricula,
      "POST /lessons": () => stream(`event: done\ndata: ${JSON.stringify({ data: lesson })}\n\n`),
      [`PATCH /lessons/${lesson.id}`]: () => json(200, { data: lesson }),
    });
    setup();
    const user = await createLesson();

    await user.click(await screen.findByRole("button", { name: "Edit" }));
    const editor = screen.getByRole("textbox", { name: "Lesson note text" });
    await user.type(editor, " Roots drink water.");

    await waitFor(
      () => expect(calls.some((c) => c.key === `PATCH /lessons/${lesson.id}`)).toBe(true),
      { timeout: 4000 },
    );
    const patch = calls.find((c) => c.key.startsWith("PATCH"));
    expect(patch?.body).toEqual({ content: `${lesson.content} Roots drink water.` });
    expect(await screen.findByText("Saved")).toBeInTheDocument();
  });

  it("warns about a blank note, never saves it, and restores the last text on leaving", async () => {
    const calls = stubFetch({
      "GET /curricula": curricula,
      "POST /lessons": () =>
        stream(`event: done
data: ${JSON.stringify({ data: lesson })}

`),
      [`PATCH /lessons/${lesson.id}`]: () => json(200, { data: lesson }),
    });
    setup();
    const user = await createLesson();

    await user.click(await screen.findByRole("button", { name: "Edit" }));
    await user.clear(screen.getByRole("textbox", { name: "Lesson note text" }));
    expect(screen.getByRole("alert")).toHaveTextContent("can't be empty");

    await user.click(screen.getByRole("button", { name: "Done editing" }));
    expect(calls.some((c) => c.key.startsWith("PATCH"))).toBe(false);
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByText(/Plants make/)).toBeInTheDocument();
  });

  it("explains a refused generation and shows no lesson", async () => {
    stubFetch({
      "GET /curricula": curricula,
      "POST /lessons": () =>
        json(429, {
          error: { code: "QUOTA_EXCEEDED", message: "You've used all 10 lesson notes this month." },
        }),
    });
    setup();
    await createLesson();

    expect(
      await screen.findByText("You've used all 10 lesson notes this month."),
    ).toBeInTheDocument();
    expect(screen.queryByRole("group", { name: "Lesson actions" })).toBeNull();
  });

  it("brings a saved lesson back from its address after a reload", async () => {
    search.params = new URLSearchParams({ id: lesson.id });
    stubFetch({
      "GET /curricula": curricula,
      [`GET /lessons/${lesson.id}`]: () => json(200, { data: lesson }),
    });
    setup();

    expect(await screen.findByRole("region", { name: lesson.title })).toBeInTheDocument();
    expect(screen.getByText("Sunlight")).toBeInTheDocument();
  });
});
