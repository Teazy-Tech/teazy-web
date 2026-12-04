import { screen, waitFor } from "@testing-library/react";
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

    const name = screen.getByRole("textbox", { name: /your name/i });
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
    await user.type(screen.getByRole("textbox", { name: /your name/i }), "Ada");
    await user.click(screen.getByRole("button", { name: "Save profile" }));

    const alert = await screen.findByRole("alert");
    expect(alert).not.toHaveTextContent("NOT_IMPLEMENTED");
    expect(toast.success).not.toHaveBeenCalled();
  });

  it("signs out", async () => {
    stubApi();
    const user = userEvent.setup();
    setup();
    await user.click(screen.getByRole("button", { name: "Sign out" }));
    expect(signOut).toHaveBeenCalledTimes(1);
  });
});
