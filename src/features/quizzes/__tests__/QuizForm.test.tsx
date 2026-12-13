import type { UserEvent } from "@testing-library/user-event";
import { beforeEach, describe, it, vi } from "vitest";
import { API_CURRICULA, stubApi } from "@/test/api";
import {
  expectGatesVisitors,
  expectNotConnectedMessage,
  expectValidates,
  type ToolFormCase,
} from "@/test/toolForm";
import { QuizForm } from "..";

vi.mock("next/navigation", () => ({
  usePathname: () => "/tool",
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("@/lib/supabase/token", () => ({
  getAccessToken: vi.fn(async () => null),
  refreshAccessToken: vi.fn(async () => null),
}));

beforeEach(() => {
  stubApi({ "/curricula": { body: { data: API_CURRICULA } } });
});

const typeTopic = (label: RegExp, text: string) => async (user: UserEvent) => {
  const { screen } = await import("@testing-library/react");
  await user.type(screen.getByRole("textbox", { name: label }), text);
};

function run(name: string, c: ToolFormCase) {
  describe(name, () => {
    it("checks required fields before anything is sent", () => expectValidates(c));
    it("opens sign-in for visitors", () => expectGatesVisitors(c));
    it("tells signed-in teachers the tool is not connected yet", () =>
      expectNotConnectedMessage(c));
  });
}

run("QuizForm", {
  ui: <QuizForm />,
  feature: "quiz",
  submit: "Create quiz",
  fill: typeTopic(/lesson notes/i, "Plants make food from light."),
  emptyError: "Paste the lesson notes to make the quiz from",
});
