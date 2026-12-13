import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { API_CURRICULA, SAVED_TEACHING_CONTEXT, stubApi, TEACHER } from "@/test/api";
import { renderWithStore } from "@/test/render";
import { LessonForm } from "..";

vi.mock("next/navigation", () => ({
  usePathname: () => "/lessons",
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("@/lib/supabase/token", () => ({
  getAccessToken: vi.fn(async () => null),
  refreshAccessToken: vi.fn(async () => null),
}));

beforeEach(() => {
  onGenerate.mockReset();
  stubApi({ "/curricula": { body: { data: API_CURRICULA } } });
});

const onGenerate = vi.fn();

function setup(signedIn: boolean) {
  return renderWithStore(<LessonForm onGenerate={onGenerate} />, {
    preloadedState: {
      session: signedIn
        ? { status: "signedIn", user: TEACHER }
        : { status: "signedOut", user: null },
      teachingContext: SAVED_TEACHING_CONTEXT,
    },
  });
}

async function fillTopic() {
  const user = userEvent.setup();
  // Curricula arrive from the API, then the saved teaching context fills the fields.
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

describe("LessonForm", () => {
  it("asks for the topic before anything is sent", async () => {
    const user = userEvent.setup();
    setup(true);
    await user.click(screen.getByRole("button", { name: "Create lesson note" }));
    expect(await screen.findByText("Enter the lesson topic")).toBeInTheDocument();
  });

  it("opens sign-in for visitors and keeps what they typed", async () => {
    const { store } = setup(false);
    await fillTopic();
    await waitFor(() => expect(store.getState().ui.openModal).toBe("authGate"));
    expect(store.getState().pendingAction.action).toMatchObject({
      feature: "lesson",
      path: "/lessons",
      values: { topic: "Photosynthesis", classLevel: "JSS 1", subjectId: "basic-science" },
    });
  });

  it("hands the values to generation for signed-in teachers", async () => {
    onGenerate.mockResolvedValue(undefined);
    setup(true);
    await fillTopic();
    await waitFor(() => expect(onGenerate).toHaveBeenCalledTimes(1));
    expect(onGenerate.mock.calls[0][0]).toMatchObject({
      curriculumId: "nigeria-nerdc",
      classLevel: "JSS 1",
      subjectId: "basic-science",
      topic: "Photosynthesis",
    });
  });

  it("shows why generation failed, in plain words, and keeps the form", async () => {
    onGenerate.mockRejectedValue({
      status: 429,
      code: "QUOTA_EXCEEDED",
      message: "You've used all 10 lesson notes this month.",
    });
    setup(true);
    await fillTopic();
    expect(
      await screen.findByText("You've used all 10 lesson notes this month."),
    ).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: /topic/i })).toHaveValue("Photosynthesis");
  });
});
