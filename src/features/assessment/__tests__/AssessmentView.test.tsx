import { act, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TEACHER } from "@/test/api";
import { assessment, assessmentPage, markedAssessment } from "@/test/fixtures/assessment";
import { renderWithStore } from "@/test/render";
import type { Assessment } from "@/store/generated/api";
import { AssessmentView } from "../components/AssessmentView";
import { POLL_MS } from "../assessment.status";

const toasts = vi.hoisted(() => ({ error: vi.fn(), success: vi.fn() }));
vi.mock("sonner", () => ({ toast: toasts }));
vi.mock("@/lib/supabase/token", () => ({
  getAccessToken: vi.fn(async () => "token"),
  refreshAccessToken: vi.fn(async () => null),
}));

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

interface Call {
  key: string;
  body?: unknown;
}

/**
 * A fake service for one script. `script.current` is what `GET /assessments/a1`
 * returns, so a test changes it to play out what the service does next.
 * Every other call is recorded; `answers` can override its response.
 */
function stubService(initial: Assessment, answers: Record<string, () => Response> = {}) {
  const script = { current: initial };
  const calls: Call[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: Request | string, init?: RequestInit) => {
      // The API client sends a Request; the page photo is fetched by hand with a URL.
      const url = new URL(typeof input === "string" ? input : input.url);
      const method = typeof input === "string" ? (init?.method ?? "GET") : input.method;
      const path = url.pathname.replace(/^\/api\/v1/, "");
      const key = `${method} ${path}`;
      const raw =
        typeof input === "string" || method === "GET"
          ? ""
          : await input
              .clone()
              .text()
              .catch(() => "");
      calls.push({ key, body: raw && raw.startsWith("{") ? JSON.parse(raw) : undefined });
      if (answers[key]) return answers[key]();
      if (key === "GET /assessments/a1") return json(200, { data: script.current });
      if (path.endsWith("/image"))
        return new Response("img", { headers: { "Content-Type": "image/jpeg" } });
      if (method === "POST" && path === "/assessments/a1/confirm")
        return json(200, { data: script.current });
      return json(200, { data: script.current });
    }),
  );
  return { script, calls, count: (key: string) => calls.filter((c) => c.key === key).length };
}

function setup() {
  return renderWithStore(<AssessmentView id="a1" />, {
    preloadedState: { session: { status: "signedIn", user: TEACHER } },
  });
}

beforeEach(() => {
  vi.stubGlobal(
    "URL",
    Object.assign(URL, { createObjectURL: vi.fn(() => "blob:page"), revokeObjectURL: vi.fn() }),
  );
  toasts.error.mockReset();
  toasts.success.mockReset();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("checking the pages", () => {
  it("shows each page's photo beside what was read, and sends corrected text with the confirmation", async () => {
    const { calls } = stubService(
      assessment({
        pages: [
          assessmentPage({ id: "p1", position: 1, text: "First page" }),
          assessmentPage({ id: "p2", position: 2, uploadPosition: 2, text: "Second page" }),
        ],
      }),
    );
    const user = userEvent.setup();
    setup();

    expect(
      await screen.findByRole("heading", { name: "Basic Science script" }),
    ).toBeInTheDocument();
    const second = await screen.findByLabelText("What we read on page 2");
    expect(second).toHaveValue("Second page");
    expect(await screen.findByAltText("Page 1 as uploaded")).toBeInTheDocument();

    await user.clear(second);
    await user.type(second, "Second page, corrected");
    await user.click(screen.getByRole("button", { name: /Confirm text and order, then mark/ }));

    await waitFor(() =>
      expect(calls.some((c) => c.key === "POST /assessments/a1/mark")).toBe(true),
    );
    const confirm = calls.find((c) => c.key === "POST /assessments/a1/confirm");
    expect(confirm?.body).toEqual({
      pageOrder: ["p1", "p2"],
      corrections: [{ pageId: "p2", text: "Second page, corrected" }],
    });
    // Confirmation comes before marking.
    expect(calls.findIndex((c) => c.key.endsWith("/confirm"))).toBeLessThan(
      calls.findIndex((c) => c.key.endsWith("/mark")),
    );
  });

  it("sends no corrections when the text was left alone", async () => {
    const { calls } = stubService(assessment());
    const user = userEvent.setup();
    setup();
    await user.click(
      await screen.findByRole("button", { name: /Confirm text and order, then mark/ }),
    );
    await waitFor(() => expect(calls.some((c) => c.key.endsWith("/confirm"))).toBe(true));
    expect(calls.find((c) => c.key.endsWith("/confirm"))?.body).toEqual({
      pageOrder: ["p1"],
      corrections: [],
    });
  });

  it("says a page couldn't be read, offers a retake, and keeps marking switched off", async () => {
    stubService(
      assessment({
        state: "ocr_failed",
        pages: [
          assessmentPage({ id: "p1" }),
          assessmentPage({
            id: "p2",
            position: 2,
            status: "unreadable",
            text: null,
            unreadableReason: "NO_READABLE_TEXT",
          }),
        ],
      }),
    );
    setup();
    expect(await screen.findByText(/couldn't read any writing on this page/)).toBeInTheDocument();
    expect(screen.getByText(/Retake or choose another photo/)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Confirm text and order, then mark/ }),
    ).toBeDisabled();
    expect(screen.getByText(/Every page needs to be read before marking/)).toBeInTheDocument();
  });

  it("sends a retaken photo for just that page, and can remove a page", async () => {
    const { calls } = stubService(
      assessment({
        state: "ocr_failed",
        pages: [
          assessmentPage({ id: "p1" }),
          assessmentPage({
            id: "p2",
            position: 2,
            status: "unreadable",
            text: null,
            unreadableReason: "EMPTY_FILE",
          }),
        ],
      }),
    );
    const user = userEvent.setup();
    setup();
    await screen.findByText(/The file is empty/);
    const input = document.querySelector(
      'input[type="file"][accept="image/*,application/pdf"]:not([multiple])',
    ) as HTMLInputElement;
    await user.upload(input, new File(["new"], "retake.jpg", { type: "image/jpeg" }));
    await waitFor(() =>
      expect(calls.some((c) => c.key === "PUT /assessments/a1/pages/p2")).toBe(true),
    );

    await user.click(screen.getByRole("button", { name: "Remove page 2" }));
    await waitFor(() =>
      expect(calls.some((c) => c.key === "DELETE /assessments/a1/pages/p2")).toBe(true),
    );
  });

  it("warns that pages may be out of order and applies the suggested order", async () => {
    const { calls } = stubService(
      assessment({
        pages: [
          assessmentPage({ id: "p1", text: "ONE" }),
          assessmentPage({ id: "p2", position: 2, text: "TWO" }),
        ],
        pageOrder: { inOrder: false, suggestedOrder: ["p2", "p1"] },
      }),
    );
    const user = userEvent.setup();
    setup();
    expect(await screen.findByText("The pages may be out of order.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Use the suggested order" }));

    // The page that was second is now first.
    const first = within(screen.getByRole("list", { name: "Script pages" })).getAllByRole(
      "listitem",
    )[0];
    expect(within(first).getByLabelText("What we read on page 1")).toHaveValue("TWO");

    await user.click(screen.getByRole("button", { name: /Confirm text and order, then mark/ }));
    await waitFor(() => expect(calls.some((c) => c.key.endsWith("/confirm"))).toBe(true));
    expect(
      (calls.find((c) => c.key.endsWith("/confirm"))?.body as { pageOrder: string[] }).pageOrder,
    ).toEqual(["p2", "p1"]);
  });

  it("moves a page earlier or later by hand", async () => {
    stubService(
      assessment({
        pages: [
          assessmentPage({ id: "p1", text: "ONE" }),
          assessmentPage({ id: "p2", position: 2, text: "TWO" }),
        ],
      }),
    );
    const user = userEvent.setup();
    setup();
    await user.click(await screen.findByRole("button", { name: "Move page 2 earlier" }));
    expect(screen.getByLabelText("What we read on page 1")).toHaveValue("TWO");
    expect(screen.getByRole("button", { name: "Move page 1 earlier" })).toBeDisabled();
  });

  it("lists what the marker flagged, with where and why", async () => {
    stubService(
      assessment({
        flags: [
          {
            id: "f1",
            kind: "reading_disagreement",
            source: "reading",
            page: 1,
            question: "1a",
            excerpt: "x squared",
            reason: "The two readings of this answer differ.",
          },
        ],
      }),
    );
    setup();
    const flags = await screen.findByRole("region", { name: "Please check" });
    expect(flags).toHaveTextContent("Readings differ · Page 1, question 1a");
    expect(flags).toHaveTextContent("The two readings of this answer differ.");
    expect(flags).toHaveTextContent("“x squared”");
  });

  it("explains a marking that failed and used no allowance", async () => {
    stubService(
      assessment({
        state: "teacher_checked",
        markingError: {
          code: "PROVIDER_UNAVAILABLE",
          message: "x",
          at: "2026-12-20T10:00:00.000Z",
        },
      }),
    );
    setup();
    expect(await screen.findByText(/nothing was used from your allowance/)).toBeInTheDocument();
    expect(screen.getByText(/AI service is busy/)).toBeInTheDocument();
  });

  it("shows why marking couldn't start, such as no allowance left", async () => {
    stubService(assessment(), {
      "POST /assessments/a1/mark": () =>
        json(429, {
          error: { code: "QUOTA_EXCEEDED", message: "You've used all 2 scripts this month." },
        }),
    });
    const user = userEvent.setup();
    setup();
    await user.click(
      await screen.findByRole("button", { name: /Confirm text and order, then mark/ }),
    );
    expect(await screen.findByText("You've used all 2 scripts this month.")).toBeInTheDocument();
  });
});

describe("waiting for the service", () => {
  it("says a page is being read and asks again every few seconds until it is done", async () => {
    vi.useFakeTimers({ toFake: ["setInterval", "clearInterval"] });
    const service = stubService(
      assessment({
        state: "ocr_pending",
        pages: [assessmentPage({ status: "pending", text: null })],
      }),
    );
    setup();
    expect(await screen.findByText("Reading this page…")).toBeInTheDocument();
    const before = service.count("GET /assessments/a1");

    await act(async () => {
      await vi.advanceTimersByTimeAsync(POLL_MS);
    });
    await waitFor(() => expect(service.count("GET /assessments/a1")).toBeGreaterThan(before));

    // The service finishes reading; the next answer shows the text and polling stops.
    service.script.current = assessment({ pages: [assessmentPage({ text: "Now read" })] });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(POLL_MS);
    });
    expect(await screen.findByLabelText("What we read on page 1")).toHaveValue("Now read");
    const settled = service.count("GET /assessments/a1");
    await act(async () => {
      await vi.advanceTimersByTimeAsync(POLL_MS * 3);
    });
    expect(service.count("GET /assessments/a1")).toBe(settled);
  });

  it("shows marking in progress, then the result when it is marked", async () => {
    vi.useFakeTimers({ toFake: ["setInterval", "clearInterval"] });
    const service = stubService(assessment({ state: "marking" }));
    setup();
    expect(await screen.findByText("Marking your script…")).toBeInTheDocument();
    expect(screen.getByText(/One page are being marked/)).toBeInTheDocument();

    service.script.current = markedAssessment();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(POLL_MS);
    });
    expect(await screen.findByRole("region", { name: "Result" })).toHaveTextContent("5 out of 8");
  });
});

describe("reviewing the marks", () => {
  it("shows the result and each question", async () => {
    stubService(
      markedAssessment({
        marking: { ...markedAssessment().marking!, manualReviewRecommended: true },
      }),
    );
    setup();
    const result = await screen.findByRole("region", { name: "Result" });
    expect(result).toHaveTextContent("5 out of 8");
    expect(result).toHaveTextContent("62.5% · Grade B · 80% sure");
    expect(result).toHaveTextContent("We recommend you check these marks yourself");
    expect(screen.getByLabelText(/Mark for question 1a/)).toHaveValue(3);
    expect(screen.getByText("Add the role of light.")).toBeInTheDocument();
  });

  it("needs a reason for a changed mark, then saves it", async () => {
    const { calls } = stubService(markedAssessment());
    const user = userEvent.setup();
    setup();
    const mark = await screen.findByLabelText(/Mark for question 1b/);
    await user.clear(mark);
    await user.type(mark, "3");

    const save = screen.getByRole("button", { name: "Save changes" });
    expect(save).toBeDisabled(); // no reason yet
    expect(screen.getByRole("button", { name: "Approve marks" })).toBeDisabled(); // unsaved changes
    await user.type(
      screen.getByLabelText(/Why are you changing question 1b/),
      "Correct method shown",
    );
    expect(save).toBeEnabled();
    await user.click(save);

    await waitFor(() =>
      expect(calls.some((c) => c.key === "PATCH /assessments/a1/marks")).toBe(true),
    );
    expect(calls.find((c) => c.key === "PATCH /assessments/a1/marks")?.body).toEqual({
      changes: [{ questionId: "1b", awarded: 3, reason: "Correct method shown" }],
    });
  });

  it("won't save a mark above the question's maximum", async () => {
    stubService(markedAssessment());
    const user = userEvent.setup();
    setup();
    const mark = await screen.findByLabelText(/Mark for question 1a/);
    await user.clear(mark);
    await user.type(mark, "9");
    await user.type(screen.getByLabelText(/Why are you changing question 1a/), "typo");
    expect(screen.getByRole("button", { name: "Save changes" })).toBeDisabled();
  });

  it("approves a marked script, and releases only an approved one", async () => {
    const service = stubService(markedAssessment());
    const user = userEvent.setup();
    const { unmount } = setup();
    expect(screen.queryByRole("button", { name: "Release marks" })).not.toBeInTheDocument();
    await user.click(await screen.findByRole("button", { name: "Approve marks" }));
    await waitFor(() => expect(service.count("POST /assessments/a1/approve")).toBe(1));
    unmount();

    stubService(markedAssessment({ state: "reviewed" }));
    const second = userEvent.setup();
    setup();
    expect(screen.queryByRole("button", { name: "Approve marks" })).not.toBeInTheDocument();
    await second.click(await screen.findByRole("button", { name: "Release marks" }));
    await waitFor(() => expect(toasts.success).toHaveBeenCalledWith("Marks released."));
  });

  it("locks the marks once released", async () => {
    stubService(markedAssessment({ state: "released", releasedAt: "2026-12-21T09:30:00.000Z" }));
    setup();
    expect(await screen.findByText(/Released 21 Dec 2026/)).toHaveTextContent(
      "can no longer be changed",
    );
    expect(screen.getByLabelText(/Mark for question 1a/)).toBeDisabled();
    expect(screen.queryByRole("button", { name: /Approve|Release|Save/ })).not.toBeInTheDocument();
  });

  it("lists every change made to the marks", async () => {
    stubService(
      markedAssessment({
        state: "reviewed",
        reviews: [
          {
            questionId: "1a",
            reviewerId: "u1",
            changedAt: "2026-12-21T09:30:00.000Z",
            oldAwarded: 2,
            newAwarded: 3,
            reason: "Alternative method",
          },
        ],
      }),
    );
    setup();
    const history = await screen.findByRole("region", { name: "Changes to the marks" });
    expect(history).toHaveTextContent("Question 1a: 2 to 3");
    expect(history).toHaveTextContent("Alternative method");
  });
});

describe("a script that can't be shown", () => {
  it("says it can't be found", async () => {
    stubService(assessment(), {
      "GET /assessments/a1": () =>
        json(404, { error: { code: "NOT_FOUND", message: "Not found." } }),
    });
    setup();
    expect(
      await screen.findByText("We couldn't find that. It may have been deleted."),
    ).toBeInTheDocument();
  });
});
