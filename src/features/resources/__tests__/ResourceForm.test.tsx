import type { UserEvent } from "@testing-library/user-event";
import { beforeEach, describe, it, vi } from "vitest";
import { API_CURRICULA, stubApi } from "@/test/api";
import {
  expectGatesVisitors,
  expectNotConnectedMessage,
  expectValidates,
  type ToolFormCase,
} from "@/test/toolForm";
import { ResourceForm } from "..";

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

run("ResourceForm: worksheet", {
  ui: <ResourceForm kind="worksheet" />,
  feature: "worksheet",
  submit: "Create worksheet",
  fill: typeTopic(/topic/i, "Adding fractions"),
  emptyError: "Enter the worksheet topic",
});

run("ResourceForm: slides", {
  ui: <ResourceForm kind="slides" />,
  feature: "slides",
  submit: "Create slides",
  fill: typeTopic(/topic/i, "Photosynthesis"),
  emptyError: "Enter the presentation topic",
});

run("ResourceForm: rubric", {
  ui: <ResourceForm kind="rubric" />,
  feature: "rubric",
  submit: "Create rubric",
  fill: typeTopic(/assignment/i, "Argumentative essay on climate change"),
  emptyError: "Describe the assignment",
});
