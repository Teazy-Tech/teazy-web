import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { stubApi, TEACHER } from "@/test/api";
import { renderWithStore } from "@/test/render";
import type { Usage } from "@/store/generated/api";
import { UsagePanel } from "../UsagePanel";

vi.mock("@/lib/supabase/token", () => ({
  getAccessToken: vi.fn(async () => "token"),
  refreshAccessToken: vi.fn(async () => null),
}));

const RESETS = "2027-01-01T00:00:00.000Z";

function usage(
  overrides: Partial<Usage["features"]> = {},
  assessment: Partial<Usage["assessment"]> = {},
): Usage {
  return {
    plan: "free",
    features: {
      periodStart: "2026-12-01T00:00:00.000Z",
      resetsAt: RESETS,
      lesson: { used: 7, limit: 10, remaining: 3 },
      quiz: { used: 0, limit: 10, remaining: 10 },
      worksheet: { used: 2, limit: 2, remaining: 0 },
      slides: { used: 0, limit: null, remaining: null },
      video: { used: 1, limit: 1, remaining: 0, credits: 0 },
      ...overrides,
    },
    assessment: {
      periodStart: "2026-12-01T00:00:00.000Z",
      resetsAt: RESETS,
      used: 1,
      limit: 2,
      remaining: 1,
      packRemaining: 0,
      ...assessment,
    },
  };
}

function setup(
  feature: Parameters<typeof UsagePanel>[0]["feature"],
  body: Usage | null,
  signedIn = true,
) {
  const fetchMock = stubApi(body ? { "/usage": { body: { data: body } } } : {});
  renderWithStore(<UsagePanel feature={feature} />, {
    preloadedState: {
      session: signedIn
        ? { status: "signedIn", user: TEACHER }
        : { status: "signedOut", user: null },
    },
  });
  return fetchMock;
}

describe("UsagePanel", () => {
  it("shows what is used, what is left and when it resets", async () => {
    setup("lesson", usage());

    expect(await screen.findByText("7 of 10 lesson notes used this month")).toBeInTheDocument();
    expect(screen.getByText(/3 left\. Resets on 1 January\./)).toBeInTheDocument();
    expect(
      screen.getByRole("progressbar", { name: "lesson notes used this month" }),
    ).toHaveAttribute("aria-valuetext", "7 of 10 used");
  });

  it("points to the plans when the allowance is used up and no credits remain", async () => {
    setup("worksheet", usage());

    expect(await screen.findByText("2 of 2 worksheets used this month")).toBeInTheDocument();
    expect(screen.getByText(/You've used this month's allowance\./)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "See plans" })).toHaveAttribute("href", "/pricing");
  });

  it("says purchased video credits cover use beyond the monthly limit", async () => {
    setup("video", usage({ video: { used: 1, limit: 1, remaining: 0, credits: 3 } }));

    expect(await screen.findByText("1 of 1 animated videos used this month")).toBeInTheDocument();
    expect(screen.getByText(/purchased credits will be used/)).toBeInTheDocument();
    expect(screen.getByText(/3 purchased video credits/)).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "See plans" })).toBeNull();
  });

  it("reads scripts marked from the assessment allowance", async () => {
    setup("assessment", usage({}, { used: 2, limit: 2, remaining: 0, packRemaining: 1 }));

    expect(await screen.findByText("2 of 2 scripts marked used this month")).toBeInTheDocument();
    expect(screen.getByText(/1 purchased marking credit\./)).toBeInTheDocument();
  });

  it("shows no meter for an unlimited allowance", async () => {
    setup("slides", usage());

    expect(await screen.findByText("Unlimited slide decks this month")).toBeInTheDocument();
    expect(screen.queryByRole("progressbar")).toBeNull();
  });

  it("shows nothing, and asks for nothing, when signed out", () => {
    const fetchMock = setup("lesson", usage(), false);

    expect(screen.queryByRole("region")).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("says plainly when the allowance can't be loaded, without blocking the page", async () => {
    setup("quiz", null);

    expect(
      await screen.findByText(/couldn't load your quizzes allowance just now/),
    ).toBeInTheDocument();
  });
});
