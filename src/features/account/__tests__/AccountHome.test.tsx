import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { stubApi, TEACHER } from "@/test/api";
import { renderWithStore } from "@/test/render";
import { AccountHome } from "..";

vi.mock("@/lib/supabase/token", () => ({
  getAccessToken: vi.fn(async () => "token"),
  refreshAccessToken: vi.fn(async () => null),
}));
const signOut = vi.hoisted(() => vi.fn());
vi.mock("@/components/auth", () => ({ useSignOut: () => signOut }));
const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock("sonner", () => ({ toast }));

const profile = {
  id: "11111111-1111-4111-8111-111111111111",
  email: "teacher@example.com",
  displayName: "Mrs Ada",
  role: "user",
  createdAt: "2026-11-01T00:00:00.000Z",
  updatedAt: "2026-11-01T00:00:00.000Z",
};

function setup() {
  return renderWithStore(<AccountHome />, {
    preloadedState: { session: { status: "signedIn", user: TEACHER } },
  });
}

beforeEach(() => {
  signOut.mockReset();
  toast.success.mockReset();
});

describe("AccountHome", () => {
  it("loads the profile from GET /me and saves the name with PATCH /me", async () => {
    const fetchMock = stubApi({
      "GET /me": { body: { data: profile } },
      "PATCH /me": { body: { data: { ...profile, displayName: "Ada Obi" } } },
    });
    const user = userEvent.setup();
    setup();

    const name = await screen.findByRole("textbox", { name: /your name/i });
    await waitFor(() => expect(name).toHaveValue("Mrs Ada"));
    await user.clear(name);
    await user.type(name, "Ada Obi");
    await user.click(screen.getByRole("button", { name: "Save profile" }));

    await waitFor(() => expect(toast.success).toHaveBeenCalledWith("Profile saved."));
    const patch = fetchMock.mock.calls.map(([r]) => r).find((r) => r.method === "PATCH");
    await expect(patch?.json()).resolves.toEqual({ displayName: "Ada Obi" });
  });

  it("shows a plain message while the profile API isn't live", async () => {
    stubApi();
    const user = userEvent.setup();
    setup();

    expect(screen.getByText("teacher@example.com")).toBeInTheDocument();
    await user.type(await screen.findByRole("textbox", { name: /your name/i }), "Ada");
    await user.click(screen.getByRole("button", { name: "Save profile" }));

    // The plan panel also reports that usage can't load here, so look at every alert.
    const alerts = await screen.findAllByRole("alert");
    expect(alerts.length).toBeGreaterThan(0);
    for (const alert of alerts) expect(alert).not.toHaveTextContent("NOT_IMPLEMENTED");
    expect(toast.success).not.toHaveBeenCalled();
  });

  describe("plan and usage", () => {
    const allowance = (used: number, limit: number | null) => ({
      used,
      limit,
      remaining: limit === null ? null : Math.max(limit - used, 0),
    });
    const usage = (overrides: object = {}) => ({
      data: {
        plan: "free",
        features: {
          periodStart: "2026-12-01",
          resetsAt: "2027-01-01T00:00:00.000Z",
          lesson: allowance(7, 10),
          quiz: allowance(0, 10),
          worksheet: allowance(2, 2),
          slides: allowance(0, 2),
          video: { ...allowance(0, 1), credits: 0 },
        },
        assessment: {
          periodStart: "2026-12-01",
          resetsAt: "2027-01-01T00:00:00.000Z",
          used: 1,
          limit: 2,
          remaining: 1,
          packRemaining: 0,
        },
        ...overrides,
      },
    });

    it("lets the teacher try again when the plan can't be loaded", async () => {
      const routes: Record<string, { status?: number; body: unknown }> = {
        "GET /me": { body: { data: profile } },
        "GET /usage": { status: 500, body: { error: { code: "INTERNAL_ERROR" } } },
      };
      stubApi(routes);
      const user = userEvent.setup();
      setup();

      const retry = await screen.findByRole("button", { name: "Try again" });
      routes["GET /usage"] = { status: 200, body: usage() }; // the API answers on the second try
      await user.click(retry);
      expect(await screen.findByRole("list", { name: "Used this month" })).toBeInTheDocument();
    });

    it("shows the plan and what is used of each allowance", async () => {
      stubApi({ "GET /me": { body: { data: profile } }, "GET /usage": { body: usage() } });
      setup();

      const list = await screen.findByRole("list", { name: "Used this month" });
      expect(screen.getByText("Free")).toBeInTheDocument();
      expect(screen.getByText(/reset on 1 January/)).toBeInTheDocument();
      expect(within(list).getByText("7 of 10 used")).toBeInTheDocument();
      expect(within(list).getByText("2 of 2 used")).toBeInTheDocument();
      expect(within(list).getByText("1 of 2 used")).toBeInTheDocument();
    });

    it("says unlimited for a paid plan, and mentions purchased credits", async () => {
      const paid = usage({ plan: "standard" });
      paid.data.features.lesson = allowance(40, null);
      paid.data.features.video = { ...allowance(3, 20), credits: 5 };
      stubApi({ "GET /me": { body: { data: profile } }, "GET /usage": { body: paid } });
      setup();

      const list = await screen.findByRole("list", { name: "Used this month" });
      expect(screen.getByText("Teazy AI Pro")).toBeInTheDocument();
      expect(within(list).getByText("Unlimited")).toBeInTheDocument();
      expect(within(list).getByText("3 of 20 used, plus 5 purchased")).toBeInTheDocument();
    });

    it("says so, without raw errors, when usage can't be loaded", async () => {
      stubApi({ "GET /me": { body: { data: profile } } });
      setup();

      expect(await screen.findByText(/couldn't load your plan/)).toBeInTheDocument();
      expect(screen.queryByText("NOT_IMPLEMENTED")).toBeNull();
      expect(screen.getByRole("link", { name: "Compare plans" })).toHaveAttribute(
        "href",
        "/pricing",
      );
    });
  });

  it("signs out", async () => {
    stubApi();
    const user = userEvent.setup();
    setup();
    await user.click(screen.getByRole("button", { name: "Sign out" }));
    expect(signOut).toHaveBeenCalledTimes(1);
  });
});
