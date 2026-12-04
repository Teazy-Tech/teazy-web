import { screen } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";
import { beforeEach, describe, it, vi } from "vitest";
import { API_CURRICULA, stubApi } from "@/test/api";
import {
  expectGatesVisitors,
  expectNotConnectedMessage,
  expectValidates,
  type ToolFormCase,
} from "@/test/toolForm";
import { AssessmentForm } from "..";

vi.mock("next/navigation", () => ({
  usePathname: () => "/assessment",
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("@/lib/supabase/token", () => ({
  getAccessToken: vi.fn(async () => null),
  refreshAccessToken: vi.fn(async () => null),
}));
// Photos are compressed on the phone; the test only needs a File back.
vi.mock("@/lib/image/compress", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/image/compress")>()),
  compressImage: vi.fn(async (file: File) => file),
}));

beforeEach(() => {
  stubApi({ "/curricula": { body: { data: API_CURRICULA } } });
});

async function addPage(user: UserEvent) {
  const input = screen.getByLabelText(/script pages/i) as HTMLInputElement;
  await user.upload(input, new File(["page"], "page1.jpg", { type: "image/jpeg" }));
  await screen.findByRole("button", { name: "Remove file 1, page1.jpg" });
}

const c: ToolFormCase = {
  ui: <AssessmentForm />,
  feature: "assessment",
  submit: "Mark script",
  fill: addPage,
  emptyError: "Add at least one page of the script",
  // Files can't survive the sign-in redirect, so the action doesn't auto-submit.
  resumes: false,
};

describe("AssessmentForm", () => {
  it("asks for the script pages", () => expectValidates(c));
  it("opens sign-in for visitors without auto-submitting", () => expectGatesVisitors(c));
  it("tells signed-in teachers marking is not connected yet", () => expectNotConnectedMessage(c));
});
