import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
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

function stubFetch(handlers: Record<string, () => Response>) {
  const calls: { key: string; body: unknown }[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: Request) => {
      const path = new URL(input.url).pathname.replace(/^\/api\/v1/, "");
      const key = `${input.method} ${path}`;
      const raw = await input.clone().text();
      calls.push({ key, body: raw ? JSON.parse(raw) : undefined });
      return (handlers[key] ?? (() => json(501, { error: { code: "NOT_IMPLEMENTED" } })))();
    }),
  );
  return calls;
}

const curricula = () => json(200, { data: API_CURRICULA });

const setup = (kind: "worksheet" | "slides" | "rubric") =>
  renderWithStore(<ResourceTool kind={kind} />, {
    preloadedState: {
      session: { status: "signedIn", user: TEACHER },
      teachingContext: SAVED_TEACHING_CONTEXT,
    },
  });

beforeEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  search.params = new URLSearchParams();
});

describe("ResourceTool", () => {
  it("makes the worksheet and keeps its id in the address", async () => {
    const calls = stubFetch({
      "GET /curricula": curricula,
      "POST /resources": () => json(201, { data: WORKSHEET }),
    });
    setup("worksheet");
    const user = userEvent.setup();
    await waitFor(() =>
      expect(screen.getByRole("combobox", { name: /class/i })).toHaveValue("JSS 1"),
    );
    await user.type(screen.getByRole("textbox", { name: /topic/i }), "Adding fractions");
    await user.click(screen.getByRole("button", { name: "Create worksheet" }));

    await waitFor(() =>
      expect(router.replace).toHaveBeenCalledWith(`/worksheets?id=${WORKSHEET.id}`, {
        scroll: false,
      }),
    );
    expect(calls.find((c) => c.key === "POST /resources")?.body).toMatchObject({
      kind: "worksheet",
      topic: "Adding fractions",
      level: "JSS 1",
      details: "Number of questions: 10.",
    });
  });

  it("explains a refused request and shows nothing", async () => {
    stubFetch({
      "GET /curricula": curricula,
      "POST /resources": () =>
        json(429, { error: { code: "QUOTA_EXCEEDED", message: "You've used all 5 worksheets." } }),
    });
    setup("worksheet");
    const user = userEvent.setup();
    await waitFor(() =>
      expect(screen.getByRole("combobox", { name: /class/i })).toHaveValue("JSS 1"),
    );
    await user.type(screen.getByRole("textbox", { name: /topic/i }), "Fractions");
    await user.click(screen.getByRole("button", { name: "Create worksheet" }));
    expect(await screen.findByText("You've used all 5 worksheets.")).toBeInTheDocument();
    expect(screen.queryByRole("group", { name: "Actions" })).toBeNull();
  });

  it("brings a saved worksheet back without the answers, and shows them on request", async () => {
    search.params = new URLSearchParams({ id: WORKSHEET.id });
    stubFetch({
      "GET /curricula": curricula,
      [`GET /resources/${WORKSHEET.id}`]: () => json(200, { data: WORKSHEET }),
    });
    setup("worksheet");
    const output = await screen.findByRole("region", { name: "Adding fractions" });
    expect(within(output).getByText(/What is 1\/2 \+ 1\/2\?/)).toBeInTheDocument();
    expect(within(output).queryByText("Answer key")).toBeNull();
    await userEvent.setup().click(within(output).getByRole("button", { name: "Show answer key" }));
    expect(within(output).getByRole("region", { name: "Answer key" })).toBeInTheDocument();
  });

  it("downloads the worksheet with the answer key only when shown", async () => {
    search.params = new URLSearchParams({ id: WORKSHEET.id });
    stubFetch({
      "GET /curricula": curricula,
      [`GET /resources/${WORKSHEET.id}`]: () => json(200, { data: WORKSHEET }),
    });
    setup("worksheet");
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: "PDF" }));
    expect(exporters.pdf.mock.calls[0]?.[0].markdown).not.toContain("Answer key");
    await user.click(screen.getByRole("button", { name: "Show answer key" }));
    await user.click(screen.getByRole("button", { name: "Word" }));
    expect(exporters.word.mock.calls[0]?.[0].markdown).toContain("## Answer key");
  });

  it("offers a PowerPoint download for slides", async () => {
    search.params = new URLSearchParams({ id: SLIDES.id });
    stubFetch({
      "GET /curricula": curricula,
      [`GET /resources/${SLIDES.id}`]: () => json(200, { data: SLIDES }),
    });
    setup("slides");
    await userEvent.setup().click(await screen.findByRole("button", { name: "PowerPoint" }));
    expect(exporters.pptx).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Photosynthesis", slides: expect.any(Array) }),
    );
  });

  it("shows a rubric as a grid of criteria and levels", async () => {
    search.params = new URLSearchParams({ id: RUBRIC.id });
    stubFetch({
      "GET /curricula": curricula,
      [`GET /resources/${RUBRIC.id}`]: () => json(200, { data: RUBRIC }),
    });
    setup("rubric");
    const table = await screen.findByRole("table");
    expect(within(table).getByRole("columnheader", { name: "Proficient" })).toBeInTheDocument();
    expect(within(table).getByRole("rowheader", { name: /Argument/ })).toBeInTheDocument();
    expect(within(table).getByText("Clear and supported")).toBeInTheDocument();
  });

  it("sends a resource of another kind to its own page", async () => {
    search.params = new URLSearchParams({ id: SLIDES.id });
    stubFetch({
      "GET /curricula": curricula,
      [`GET /resources/${SLIDES.id}`]: () => json(200, { data: SLIDES }),
    });
    setup("worksheet");
    await waitFor(() =>
      expect(router.replace).toHaveBeenCalledWith(`/slides?id=${SLIDES.id}`, { scroll: false }),
    );
    expect(screen.queryByRole("region", { name: "Photosynthesis" })).toBeNull();
  });

  it("says so when a resource has no content to show", async () => {
    search.params = new URLSearchParams({ id: WORKSHEET.id });
    stubFetch({
      "GET /curricula": curricula,
      [`GET /resources/${WORKSHEET.id}`]: () =>
        json(200, { data: { ...WORKSHEET, content: null } }),
    });
    setup("worksheet");
    expect(await screen.findByText("This worksheet has no content to show.")).toBeInTheDocument();
    expect(router.replace).not.toHaveBeenCalled();
  });
});
