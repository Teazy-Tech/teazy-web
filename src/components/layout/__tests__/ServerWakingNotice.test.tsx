import { act, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderWithStore } from "@/test/render";
import { api } from "@/store/generated/api";
import { ServerWakingNotice, SLOW_REQUEST_MS } from "../ServerWakingNotice";

vi.mock("@/lib/supabase/token", () => ({
  getAccessToken: vi.fn(async () => null),
  refreshAccessToken: vi.fn(async () => null),
}));

const NOTICE = /Still connecting to Teazy/;

let answer: () => void;

beforeEach(() => {
  // Only the clock: reading a response body needs the real microtask and immediate queues.
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  // A server that answers only when the test says so.
  vi.stubGlobal(
    "fetch",
    vi.fn(
      () =>
        new Promise<Response>((resolve) => {
          answer = () =>
            resolve(
              new Response(JSON.stringify({ data: [] }), {
                headers: { "Content-Type": "application/json" },
              }),
            );
        }),
    ),
  );
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("ServerWakingNotice", () => {
  it("shows nothing while no request is waiting", () => {
    renderWithStore(<ServerWakingNotice />);
    expect(screen.queryByText(NOTICE)).toBeNull();
  });

  it("appears only once a request has been waiting too long, and goes when it is answered", async () => {
    const { store } = renderWithStore(<ServerWakingNotice />);
    await act(async () => {
      void store.dispatch(api.endpoints.listCurricula.initiate());
    });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(SLOW_REQUEST_MS - 100);
    });
    expect(screen.queryByText(NOTICE)).toBeNull();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(200);
    });
    expect(screen.getByRole("status")).toHaveTextContent(NOTICE);

    vi.useRealTimers(); // `waitFor` polls with the real clock
    await act(async () => {
      answer();
      await new Promise((resolve) => setImmediate(resolve));
    });
    await waitFor(() => expect(screen.queryByText(NOTICE)).toBeNull(), { timeout: 2000 });
  });
});
