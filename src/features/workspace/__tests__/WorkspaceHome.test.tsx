import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { TEACHER } from "@/test/api";
import { renderWithStore } from "@/test/render";
import { WorkspaceHome } from "..";

const router = vi.hoisted(() => ({ replace: vi.fn() }));
const search = vi.hoisted(() => ({ params: new URLSearchParams() }));
const toasts = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock("next/navigation", () => ({
  usePathname: () => "/workspace",
  useRouter: () => router,
  useSearchParams: () => search.params,
}));
vi.mock("@/lib/supabase/token", () => ({
  getAccessToken: vi.fn(async () => "token"),
  refreshAccessToken: vi.fn(async () => null),
}));
vi.mock("sonner", () => ({ toast: toasts }));

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

/** `type` is what the item is; it defaults to the kind, as for lessons and quizzes. */
const item = (kind: string, id: string, title: string, type: string = kind) => ({
  kind,
  type,
  id,
  title,
  curriculum: "Nigerian",
  subject: "Mathematics",
  classLevel: "JSS 1",
  createdAt: "2026-12-01T10:00:00.000Z",
  updatedAt: "2026-12-01T10:00:00.000Z",
});
const page = (data: unknown[], nextCursor: string | null = null) =>
  json(200, { data, meta: { nextCursor } });

/** Answers every call with `answer(url, method)` and records the calls. */
function stubFetch(answer: (url: URL, method: string) => Response) {
  const calls: { url: URL; method: string }[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: Request) => {
      const url = new URL(input.url);
      calls.push({ url, method: input.method });
      return answer(url, input.method);
    }),
  );
  return calls;
}

const setup = () =>
  renderWithStore(<WorkspaceHome />, {
    preloadedState: { session: { status: "signedIn", user: TEACHER } },
  });

describe("WorkspaceHome", () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
    search.params = new URLSearchParams();
  });

  it("lists saved work, linking what can be opened", async () => {
    stubFetch(() =>
      page([
        item("lesson", "l1", "Fractions"),
        item("resource", "r1", "Sheet"),
        item("assessment", "a1", "Marked script"),
      ]),
    );
    setup();
    const list = await screen.findByRole("list", { name: "Your saved work" });
    expect(within(list).getByRole("link", { name: "Fractions" })).toHaveAttribute(
      "href",
      "/lessons?id=l1",
    );
    expect(within(list).getByRole("link", { name: "Sheet" })).toHaveAttribute(
      "href",
      "/worksheets?id=r1",
    );
    expect(within(list).queryByRole("link", { name: "Marked script" })).not.toBeInTheDocument();
    expect(within(list).getByText("Can't be opened here yet.")).toBeInTheDocument();
    expect(list).toHaveTextContent("lesson note · Mathematics · JSS 1 · Nigerian · 1 Dec 2026");
  });

  it("tells worksheets, slides and rubrics apart and opens each on its own page", async () => {
    stubFetch(() =>
      page([
        item("resource", "w1", "Fractions sheet", "worksheet"),
        item("resource", "s1", "Cells deck", "slides"),
        item("resource", "u1", "Essay rubric", "rubric"),
        item("resource", "x1", "Old thing", "resource"),
      ]),
    );
    setup();
    const list = await screen.findByRole("list", { name: "Your saved work" });
    expect(within(list).getByRole("link", { name: "Fractions sheet" })).toHaveAttribute(
      "href",
      "/worksheets?id=w1",
    );
    expect(within(list).getByRole("link", { name: "Cells deck" })).toHaveAttribute(
      "href",
      "/slides?id=s1",
    );
    expect(within(list).getByRole("link", { name: "Essay rubric" })).toHaveAttribute(
      "href",
      "/rubrics?id=u1",
    );
    expect(list).toHaveTextContent("worksheet · Mathematics");
    expect(list).toHaveTextContent("slide deck · Mathematics");
    expect(list).toHaveTextContent("rubric · Mathematics");
    // A resource the API could not name falls back to the worksheet page.
    expect(within(list).getByRole("link", { name: "Old thing" })).toHaveAttribute(
      "href",
      "/worksheets?id=x1",
    );
  });

  it("lists saved videos, deletes them by kind, and says they can't be opened yet", async () => {
    const calls = stubFetch((url, method) =>
      method === "DELETE"
        ? new Response(null, { status: 204 })
        : page([item("video", "job_9f2", "Photosynthesis video")]),
    );
    setup();
    const list = await screen.findByRole("list", { name: "Your saved work" });
    expect(within(list).queryByRole("link")).not.toBeInTheDocument();
    expect(list).toHaveTextContent("video · Mathematics");
    expect(within(list).getByText("Can't be opened here yet.")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Delete Photosynthesis video" }));
    await userEvent.click(await screen.findByRole("button", { name: "Delete" }));
    await waitFor(() =>
      expect(
        calls.some(
          (c) => c.method === "DELETE" && c.url.pathname.endsWith("/workspace/video/job_9f2"),
        ),
      ).toBe(true),
    );
  });

  it("filters by videos", async () => {
    const calls = stubFetch(() => page([]));
    search.params = new URLSearchParams("kind=video");
    setup();
    await waitFor(() =>
      expect(calls.some((c) => c.url.searchParams.get("kind") === "video")).toBe(true),
    );
    expect(screen.getByRole("button", { name: "Videos" })).toHaveAttribute("aria-pressed", "true");
  });

  it("shows an empty state that links to every tool", async () => {
    stubFetch(() => page([]));
    setup();
    expect(await screen.findByRole("heading", { name: "Nothing saved here yet" })).toBeVisible();
    const links = within(screen.getByRole("list", { name: "Create something" })).getAllByRole(
      "link",
    );
    expect(links.map((l) => l.getAttribute("href"))).toEqual([
      "/lessons",
      "/quizzes",
      "/worksheets",
      "/slides",
      "/rubrics",
      "/videos",
      "/simplifier",
      "/assessment",
    ]);
  });

  it("filters by kind through the address", async () => {
    stubFetch(() => page([]));
    setup();
    await userEvent.setup().click(screen.getByRole("button", { name: "Quizzes" }));
    expect(router.replace).toHaveBeenCalledWith("/workspace?kind=quiz", { scroll: false });
  });

  it("asks the API for the kind in the address", async () => {
    search.params = new URLSearchParams("kind=quiz");
    const calls = stubFetch(() => page([item("quiz", "q1", "Fractions quiz")]));
    setup();
    await screen.findByRole("link", { name: "Fractions quiz" });
    expect(calls[0]?.url.searchParams.get("kind")).toBe("quiz");
    expect(screen.getByRole("button", { name: "Quizzes" })).toHaveAttribute("aria-pressed", "true");
  });

  it("searches after typing stops, and says so when nothing matches", async () => {
    const calls = stubFetch((url) =>
      page(url.searchParams.get("q") ? [] : [item("lesson", "l1", "Fractions")]),
    );
    setup();
    await screen.findByRole("link", { name: "Fractions" });
    await userEvent
      .setup()
      .type(screen.getByRole("searchbox", { name: "Search your work" }), "zzz");
    expect(await screen.findByRole("heading", { name: "Nothing matches" })).toBeVisible();
    expect(calls.at(-1)?.url.searchParams.get("q")).toBe("zzz");
    expect(calls.filter((c) => c.url.searchParams.get("q") === "z")).toHaveLength(0);
  });

  it("loads the next page with the cursor from the API", async () => {
    const calls = stubFetch((url) =>
      url.searchParams.get("cursor") === "abc"
        ? page([item("quiz", "q2", "Second page")])
        : page([item("lesson", "l1", "First page")], "abc"),
    );
    setup();
    await screen.findByRole("link", { name: "First page" });
    await userEvent.setup().click(screen.getByRole("button", { name: "Load more" }));
    expect(await screen.findByRole("link", { name: "Second page" })).toBeVisible();
    expect(screen.getByRole("link", { name: "First page" })).toBeVisible();
    expect(calls.at(-1)?.url.searchParams.get("cursor")).toBe("abc");
    expect(screen.queryByRole("button", { name: "Load more" })).not.toBeInTheDocument();
  });

  it("asks before deleting, and deletes on confirm", async () => {
    let deleted = false;
    const calls = stubFetch((_url, method) => {
      if (method === "DELETE") {
        deleted = true;
        return json(200, { data: { deleted: true } });
      }
      return page(deleted ? [] : [item("lesson", "l1", "Fractions")]);
    });
    setup();
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: "Delete Fractions" }));
    const dialog = await screen.findByRole("alertdialog", { name: "Delete this lesson note?" });
    expect(calls.some((c) => c.method === "DELETE")).toBe(false);
    await user.click(within(dialog).getByRole("button", { name: "Delete" }));
    await waitFor(() => expect(toasts.success).toHaveBeenCalledWith("Deleted."));
    expect(calls.find((c) => c.method === "DELETE")?.url.pathname).toMatch(/lessons\/l1$|l1$/);
    expect(await screen.findByRole("heading", { name: "Nothing saved here yet" })).toBeVisible();
  });

  it("keeps the item when the person chooses Keep it", async () => {
    const calls = stubFetch(() => page([item("lesson", "l1", "Fractions")]));
    setup();
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: "Delete Fractions" }));
    await user.click(await screen.findByRole("button", { name: "Keep it" }));
    expect(calls.some((c) => c.method === "DELETE")).toBe(false);
    expect(screen.getByRole("link", { name: "Fractions" })).toBeVisible();
  });

  it("offers a retry when the list fails", async () => {
    let fail = true;
    stubFetch(() =>
      fail ? json(500, { error: { code: "INTERNAL", message: "Boom" } }) : page([]),
    );
    setup();
    expect(await screen.findByRole("alert")).toBeVisible();
    fail = false;
    await userEvent.setup().click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByRole("heading", { name: "Nothing saved here yet" })).toBeVisible();
  });
});
