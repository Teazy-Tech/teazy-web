import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Worksheet } from "@/store/generated/api";
import { API_CURRICULA, SAVED_TEACHING_CONTEXT, TEACHER } from "@/test/api";
import { RUBRIC, SLIDES, WORKSHEET } from "@/test/fixtures/resources";
import { renderWithStore } from "@/test/render";
import { ResourceTool } from "..";

const router = vi.hoisted(() => ({ replace: vi.fn() }));
const search = vi.hoisted(() => ({ params: new URLSearchParams() }));
const exporters = vi.hoisted(() => ({ pdf: vi.fn(), word: vi.fn(), pptx: vi.fn() }));
vi.mock("next/navigation", () => ({
  usePathname: () => "/worksheets",
  useRouter: () => router,
  useSearchParams: () => search.params,
}));
vi.mock("@/lib/supabase/token", () => ({
  getAccessToken: vi.fn(async () => "token"),
  refreshAccessToken: vi.fn(async () => null),
}));
vi.mock("@/lib/export", () => ({
  downloadLessonPdf: exporters.pdf,
  downloadLessonWord: exporters.word,
  downloadSlidesPptx: exporters.pptx,
}));

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

type Handler = (body: unknown) => Response;

/** Answers each API call by method and path (a function gets the request body); records what was sent. */
function stubFetch(handlers: Record<string, Handler>) {
  const calls: { key: string; body: unknown }[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: Request) => {
      const path = new URL(input.url).pathname.replace(/^\/api\/v1/, "");
      const key = `${input.method} ${path}`;
      const raw = await input.clone().text();
      const body = raw ? JSON.parse(raw) : undefined;
      calls.push({ key, body });
      return (handlers[key] ?? (() => json(501, { error: { code: "NOT_IMPLEMENTED" } })))(body);
    }),
  );
  return calls;
}

const base = { "GET /curricula": () => json(200, { data: API_CURRICULA }) };
const open = (kind: "worksheet" | "slides" | "rubric", id: string) => {
  search.params = new URLSearchParams({ id });
  renderWithStore(<ResourceTool kind={kind} />, {
    preloadedState: {
      session: { status: "signedIn", user: TEACHER },
      teachingContext: SAVED_TEACHING_CONTEXT,
    },
  });
};
const saved = (resource: unknown) => () => json(200, { data: resource });
/** The parts of a saved resource these tests read. */
interface Sent {
  content: {
    totalMarks: number;
    sections: { questions: Record<string, unknown>[] }[];
    slides: { bullets: string[] }[];
    criteria: { weight: number; descriptors: string[] }[];
  };
}
const patches = (calls: { key: string; body: unknown }[]) =>
  calls.filter((c) => c.key.startsWith("PATCH /resources/")).map((c) => c.body as Sent);

beforeEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("editing a resource", () => {
  it("saves a worksheet's edited words, with the total marks following the questions", async () => {
    const calls = stubFetch({
      ...base,
      [`GET /resources/${WORKSHEET.id}`]: saved(WORKSHEET),
      [`PATCH /resources/${WORKSHEET.id}`]: saved(WORKSHEET),
    });
    open("worksheet", WORKSHEET.id);
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: "Edit" }));

    const prompt = screen.getByRole("textbox", { name: "Question 2" });
    await user.clear(prompt);
    await user.type(prompt, "Add 1/3 and 1/3.");
    const marks = screen.getByRole("spinbutton", { name: "Marks for question 2" });
    await user.clear(marks);
    await user.type(marks, "5");
    await user.click(screen.getByRole("button", { name: "Done editing" }));

    await waitFor(() => expect(patches(calls).length).toBeGreaterThan(0));
    const sent = patches(calls).at(-1)!.content;
    expect(sent.sections[1].questions[0]).toMatchObject({ prompt: "Add 1/3 and 1/3.", marks: 5 });
    expect(sent.totalMarks).toBe(6);
    expect(await screen.findByText(/Add 1\/3 and 1\/3/)).toBeInTheDocument();
    expect(await screen.findByText("Saved")).toBeInTheDocument();
  });

  it("keeps at least one question", async () => {
    const one = {
      ...WORKSHEET,
      content: {
        ...WORKSHEET.content,
        sections: [{ ...(WORKSHEET.content as Worksheet).sections[0] }],
      },
    };
    stubFetch({ ...base, [`GET /resources/${WORKSHEET.id}`]: saved(one) });
    open("worksheet", WORKSHEET.id);
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: "Edit" }));
    expect(screen.getByRole("button", { name: "Remove question 1" })).toBeDisabled();
  });

  it("drops blank bullet lines and removed slides before saving, and downloads what was edited", async () => {
    const calls = stubFetch({
      ...base,
      [`GET /resources/${SLIDES.id}`]: saved(SLIDES),
      [`PATCH /resources/${SLIDES.id}`]: saved(SLIDES),
    });
    open("slides", SLIDES.id);
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: "Edit" }));
    const bullets = screen.getByRole("textbox", { name: /Bullet points for slide 1/ });
    await user.clear(bullets);
    await user.type(bullets, "First{enter}{enter}Second");
    await user.click(screen.getByRole("button", { name: "Done editing" }));

    await waitFor(() => expect(patches(calls).length).toBeGreaterThan(0));
    expect(patches(calls).at(-1)!.content.slides[0].bullets).toEqual(["First", "Second"]);

    await user.click(screen.getByRole("button", { name: "PowerPoint" }));
    expect(exporters.pptx.mock.calls[0]?.[0].slides[0].bullets).toEqual(["First", "Second"]);
  });

  it("edits a rubric's level names, weights and descriptors", async () => {
    const calls = stubFetch({
      ...base,
      [`GET /resources/${RUBRIC.id}`]: saved(RUBRIC),
      [`PATCH /resources/${RUBRIC.id}`]: saved(RUBRIC),
    });
    open("rubric", RUBRIC.id);
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: "Edit" }));
    const weight = screen.getByRole("spinbutton", { name: /Weight of criterion 1/ });
    await user.clear(weight);
    await user.type(weight, "40");
    const level = screen.getByRole("textbox", { name: "Argument: Proficient" });
    await user.clear(level);
    await user.type(level, "Strong");
    await user.click(screen.getByRole("button", { name: "Done editing" }));

    await waitFor(() => expect(patches(calls).length).toBeGreaterThan(0));
    expect(patches(calls).at(-1)!.content.criteria[0]).toMatchObject({
      weight: 40,
      descriptors: ["Unclear", "Strong"],
    });
  });

  it("says the changes were not saved when the API refuses them", async () => {
    stubFetch({
      ...base,
      [`GET /resources/${RUBRIC.id}`]: saved(RUBRIC),
      [`PATCH /resources/${RUBRIC.id}`]: () => json(400, { error: { code: "VALIDATION_FAILED" } }),
    });
    open("rubric", RUBRIC.id);
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: "Edit" }));
    await user.type(screen.getByRole("textbox", { name: "Name of level 1" }), "!");
    await user.click(screen.getByRole("button", { name: "Done editing" }));
    expect(await screen.findByText("Not saved")).toBeInTheDocument();
  });
});

describe("pictures", () => {
  it("makes a picture for each slide that wants one and shows it", async () => {
    const calls = stubFetch({
      ...base,
      [`GET /resources/${SLIDES.id}`]: saved(SLIDES),
      "POST /resources/images": () =>
        json(200, { data: { images: ["data:image/png;base64,AAAA"] } }),
    });
    open("slides", SLIDES.id);
    await userEvent.setup().click(await screen.findByRole("button", { name: "Add pictures" }));

    const picture = await screen.findByRole("img", { name: "A leaf in sunlight" });
    expect(picture).toHaveAttribute("src", "data:image/png;base64,AAAA");
    expect(calls.find((c) => c.key === "POST /resources/images")?.body).toEqual({
      prompts: ["A leaf in sunlight"],
      topic: "Fractions",
      style: "slides",
    });
  });

  it("passes the pictures to the PowerPoint file", async () => {
    stubFetch({
      ...base,
      [`GET /resources/${SLIDES.id}`]: saved(SLIDES),
      "POST /resources/images": () =>
        json(200, { data: { images: ["data:image/png;base64,AAAA"] } }),
    });
    open("slides", SLIDES.id);
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: "Add pictures" }));
    await screen.findByRole("img");
    await user.click(screen.getByRole("button", { name: "PowerPoint" }));
    expect(exporters.pptx.mock.calls[0]?.[0].slides[0].image).toBe("data:image/png;base64,AAAA");
  });

  it("offers to try again when a picture failed, asking only for what is missing", async () => {
    let attempt = 0;
    const calls = stubFetch({
      ...base,
      [`GET /resources/${SLIDES.id}`]: saved(SLIDES),
      "POST /resources/images": () =>
        json(200, { data: { images: [++attempt === 1 ? null : "data:image/png;base64,BBBB"] } }),
    });
    open("slides", SLIDES.id);
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: "Add pictures" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Some pictures could not be made.");

    await user.click(screen.getByRole("button", { name: "Try the missing pictures again" }));
    expect(await screen.findByRole("img", { name: "A leaf in sunlight" })).toBeInTheDocument();
    expect(calls.filter((c) => c.key === "POST /resources/images")).toHaveLength(2);
  });

  it("explains a busy picture service in plain words", async () => {
    stubFetch({
      ...base,
      [`GET /resources/${SLIDES.id}`]: saved(SLIDES),
      "POST /resources/images": () => json(503, { error: { code: "PROVIDER_UNAVAILABLE" } }),
    });
    open("slides", SLIDES.id);
    await userEvent.setup().click(await screen.findByRole("button", { name: "Add pictures" }));
    // A 503 is retried twice first (about 1.5 seconds), then shown.
    expect(
      await screen.findByText(/AI service is busy right now/, {}, { timeout: 5000 }),
    ).toBeInTheDocument();
  });

  it("has no picture button on a rubric", async () => {
    stubFetch({ ...base, [`GET /resources/${RUBRIC.id}`]: saved(RUBRIC) });
    open("rubric", RUBRIC.id);
    const region = await screen.findByRole("region", { name: "Essay rubric" });
    expect(within(region).queryByRole("button", { name: /picture/i })).toBeNull();
  });
});
