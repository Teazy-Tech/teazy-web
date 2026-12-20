import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { API_CURRICULA, stubApi } from "@/test/api";
import { api } from "../generated/api";
import { makeStore } from "../makeStore";

vi.mock("@/lib/supabase/token", () => ({
  getAccessToken: vi.fn(async () => "token"),
  refreshAccessToken: vi.fn(async () => null),
}));

const MINUTE = 60_000;

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

/** Opens a screen's subscription, then closes it, as navigating away does. */
async function visitAndLeave(store: ReturnType<typeof makeStore>) {
  const subscription = store.dispatch(api.endpoints.listCurricula.initiate());
  await subscription;
  subscription.unsubscribe();
}

describe("response cache", () => {
  it("keeps the curricula after the screen using them closes, so coming back asks nothing", async () => {
    const fetchMock = stubApi({ "/curricula": { body: { data: API_CURRICULA } } });
    const store = makeStore();

    await visitAndLeave(store);
    await vi.advanceTimersByTimeAsync(30 * MINUTE); // RTK Query's default is 1 minute
    await visitAndLeave(store);

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("asks again after the long cache life has passed", async () => {
    const fetchMock = stubApi({ "/curricula": { body: { data: API_CURRICULA } } });
    const store = makeStore();

    await visitAndLeave(store);
    await vi.advanceTimersByTimeAsync(61 * MINUTE);
    await visitAndLeave(store);

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("answers two screens that ask at the same time with one request", async () => {
    const fetchMock = stubApi({ "/curricula": { body: { data: API_CURRICULA } } });
    const store = makeStore();

    const first = store.dispatch(api.endpoints.listCurricula.initiate());
    const second = store.dispatch(api.endpoints.listCurricula.initiate());
    await Promise.all([first, second]);

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
