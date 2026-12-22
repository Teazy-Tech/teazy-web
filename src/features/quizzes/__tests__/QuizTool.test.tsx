import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { API_CURRICULA, SAVED_TEACHING_CONTEXT, TEACHER } from "@/test/api";
import { QUIZ } from "@/test/fixtures/quiz";
import { renderWithStore } from "@/test/render";
import { QuizTool } from "..";

const router = vi.hoisted(() => ({ replace: vi.fn() }));
const search = vi.hoisted(() => ({ params: new URLSearchParams() }));
const exporters = vi.hoisted(() => ({ pdf: vi.fn(), word: vi.fn() }));
vi.mock("next/navigation", () => ({
  usePathname: () => "/quizzes",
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
}));

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

/** Answers each API call by method and path; records what was sent. */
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
const getQuiz = () => json(200, { data: QUIZ });

function setup() {
  return renderWithStore(<QuizTool />, {
    preloadedState: {
      session: { status: "signedIn", user: TEACHER },
      teachingContext: SAVED_TEACHING_CONTEXT,
    },
  });
}

async function createQuiz() {
  const user = userEvent.setup();
  await waitFor(() =>
    expect(screen.getByRole("combobox", { name: /class/i })).toHaveValue("JSS 1"),
  );
  await user.type(
    screen.getByRole("textbox", { name: /lesson notes/i }),
    "Plants make food from light.",
  );
  await user.click(screen.getByRole("button", { name: "Create quiz" }));
  return user;
}

beforeEach(() => {
  router.replace.mockReset();
  exporters.pdf.mockReset();
  exporters.word.mockReset();
  search.params = new URLSearchParams();
});

describe("QuizTool", () => {
  it("makes the quiz from the lesson notes and keeps its id in the address", async () => {
    const calls = stubFetch({
      "GET /curricula": curricula,
      "POST /quizzes": () => json(201, { data: QUIZ }),
    });
    setup();
    await createQuiz();

    await waitFor(() =>
      expect(router.replace).toHaveBeenCalledWith(`/quizzes?id=${QUIZ.id}`, { scroll: false }),
    );
    expect(calls.find((c) => c.key === "POST /quizzes")?.body).toEqual({
      lessonContent: "Plants make food from light.",
      curriculum: "Nigeria (NERDC)",
      classLevel: "JSS 1",
      subject: "Basic Science",
      multipleChoiceCount: 8,
      shortAnswerCount: 2,
    });
  });

  it("explains a refused quiz and shows none", async () => {
    stubFetch({
      "GET /curricula": curricula,
      "POST /quizzes": () =>
        json(429, {
          error: { code: "QUOTA_EXCEEDED", message: "You've used all 10 quizzes this month." },
        }),
    });
    setup();
    await createQuiz();

    expect(await screen.findByText("You've used all 10 quizzes this month.")).toBeInTheDocument();
    expect(screen.queryByRole("group", { name: "Quiz actions" })).toBeNull();
  });

  describe("a saved quiz", () => {
    beforeEach(() => {
      search.params = new URLSearchParams({ id: QUIZ.id });
      stubFetch({ "GET /curricula": curricula, [`GET /quizzes/${QUIZ.id}`]: getQuiz });
    });

    it("comes back from its address with the questions and no answers", async () => {
      setup();
      const output = await screen.findByRole("region", { name: QUIZ.title });
      expect(within(output).getByText("What do plants need to make food?")).toBeInTheDocument();
      expect(within(output).getByText("Name the green substance in leaves.")).toBeInTheDocument();
      expect(within(output).queryByRole("region", { name: "Answer key" })).toBeNull();
      expect(within(output).queryByText("Chlorophyll")).toBeNull();
    });

    it("shows and hides the answer key", async () => {
      setup();
      const user = userEvent.setup();
      await screen.findByRole("region", { name: QUIZ.title });

      await user.click(screen.getByRole("button", { name: "Show answer key" }));
      const key = screen.getByRole("region", { name: "Answer key" });
      expect(within(key).getByText("Total marks: 4")).toBeInTheDocument();
      expect(within(key).getByText("Chlorophyll")).toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: "Hide answer key" }));
      expect(screen.queryByRole("region", { name: "Answer key" })).toBeNull();
    });

    it("downloads the questions alone, then with the answer key once it is shown", async () => {
      setup();
      const user = userEvent.setup();
      await screen.findByRole("region", { name: QUIZ.title });

      await user.click(screen.getByRole("button", { name: /PDF/ }));
      await waitFor(() => expect(exporters.pdf).toHaveBeenCalledTimes(1));
      expect(exporters.pdf.mock.calls[0][0]).toMatchObject({
        title: "Photosynthesis quiz",
        subtitle: "Basic Science · JSS 1 · Nigeria (NERDC)",
      });
      expect(exporters.pdf.mock.calls[0][0].markdown).not.toContain("Answer key");

      await user.click(screen.getByRole("button", { name: "Show answer key" }));
      await user.click(screen.getByRole("button", { name: /Word/ }));
      await waitFor(() => expect(exporters.word).toHaveBeenCalledTimes(1));
      expect(exporters.word.mock.calls[0][0].markdown).toContain("## Answer key");
    });

    it("prints through the browser", async () => {
      const print = vi.spyOn(window, "print").mockImplementation(() => undefined);
      setup();
      const user = userEvent.setup();
      await screen.findByRole("region", { name: QUIZ.title });
      await user.click(screen.getByRole("button", { name: /Print/ }));
      expect(print).toHaveBeenCalledTimes(1);
      print.mockRestore();
    });
  });
});
