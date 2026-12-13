import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { API_CURRICULA, SAVED_TEACHING_CONTEXT, stubApi, TEACHER } from "@/test/api";
import { renderWithStore } from "@/test/render";
import { expectGatesVisitors, expectValidates, type ToolFormCase } from "@/test/toolForm";
import { QuizForm } from "..";

vi.mock("next/navigation", () => ({
  usePathname: () => "/tool",
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("@/lib/supabase/token", () => ({
  getAccessToken: vi.fn(async () => null),
  refreshAccessToken: vi.fn(async () => null),
}));

const onGenerate = vi.fn();

beforeEach(() => {
  onGenerate.mockReset();
  stubApi({ "/curricula": { body: { data: API_CURRICULA } } });
});

const typeNotes = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.type(
    screen.getByRole("textbox", { name: /lesson notes/i }),
    "Plants make food from light.",
  );
};

const formCase: ToolFormCase = {
  ui: <QuizForm onGenerate={onGenerate} />,
  feature: "quiz",
  submit: "Create quiz",
  fill: typeNotes,
  emptyError: "Paste the lesson notes to make the quiz from",
};

async function submitSignedIn() {
  const user = userEvent.setup();
  renderWithStore(<QuizForm onGenerate={onGenerate} />, {
    preloadedState: {
      session: { status: "signedIn", user: TEACHER },
      teachingContext: SAVED_TEACHING_CONTEXT,
    },
  });
  await waitFor(() =>
    expect(screen.getByRole("combobox", { name: /class/i })).toHaveValue("JSS 1"),
  );
  await typeNotes(user);
  await user.click(screen.getByRole("button", { name: "Create quiz" }));
}

describe("QuizForm", () => {
  it("checks required fields before anything is sent", () => expectValidates(formCase));
  it("opens sign-in for visitors", () => expectGatesVisitors(formCase));

  it("hands the lesson notes and teaching context to generation", async () => {
    onGenerate.mockResolvedValue(undefined);
    await submitSignedIn();
    await waitFor(() => expect(onGenerate).toHaveBeenCalledTimes(1));
    expect(onGenerate.mock.calls[0][0]).toMatchObject({
      curriculumId: "nigeria-nerdc",
      classLevel: "JSS 1",
      subjectId: "basic-science",
      lessonContent: "Plants make food from light.",
    });
  });

  it("shows why generation failed and keeps what was typed", async () => {
    onGenerate.mockRejectedValue({
      status: 429,
      code: "QUOTA_EXCEEDED",
      message: "You've used all 10 quizzes this month.",
    });
    await submitSignedIn();
    expect(await screen.findByText("You've used all 10 quizzes this month.")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: /lesson notes/i })).toHaveValue(
      "Plants make food from light.",
    );
  });
});
