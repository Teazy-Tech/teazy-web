import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useAutosave } from "./useAutosave";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

/** A save whose promise the test settles by hand, in the order the calls were made. */
function manualSave() {
  const calls: { value: string; resolve: () => void; reject: () => void }[] = [];
  const save = vi.fn(
    (value: string) =>
      new Promise<void>((resolve, reject) => {
        calls.push({ value, resolve, reject: () => reject(new Error("no")) });
      }),
  );
  return { save, calls };
}

describe("useAutosave", () => {
  it("waits for the teacher to stop typing, then saves only the latest text", async () => {
    const { save, calls } = manualSave();
    const { result } = renderHook(() => useAutosave(save));
    act(() => result.current.queue("a"));
    act(() => result.current.queue("ab"));
    expect(result.current.status).toBe("saving");

    await act(async () => void vi.advanceTimersByTime(999));
    expect(save).not.toHaveBeenCalled();
    await act(async () => void vi.advanceTimersByTime(1));
    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith("ab");

    await act(async () => calls[0].resolve());
    expect(result.current.status).toBe("saved");
  });

  it("never runs two saves at once, and sends the newest edit after the running one", async () => {
    const { save, calls } = manualSave();
    const { result } = renderHook(() => useAutosave(save));
    act(() => result.current.queue("first"));
    await act(async () => void result.current.flush());
    expect(calls.map((c) => c.value)).toEqual(["first"]);

    act(() => result.current.queue("second"));
    await act(async () => void result.current.flush());
    expect(calls).toHaveLength(1); // still waiting for the first

    await act(async () => calls[0].resolve());
    expect(calls.map((c) => c.value)).toEqual(["first", "second"]);
    await act(async () => calls[1].resolve());
    expect(result.current.status).toBe("saved");
  });

  it("keeps a failed edit and sends it again on retry", async () => {
    const { save, calls } = manualSave();
    const { result } = renderHook(() => useAutosave(save));
    act(() => result.current.queue("draft"));
    await act(async () => void result.current.flush());
    await act(async () => calls[0].reject());
    expect(result.current.status).toBe("error");

    await act(async () => void result.current.retry());
    expect(calls.map((c) => c.value)).toEqual(["draft", "draft"]);
    await act(async () => calls[1].resolve());
    expect(result.current.status).toBe("saved");
  });

  it("is not stuck on error when a newer edit saves after a failure", async () => {
    const { save, calls } = manualSave();
    const { result } = renderHook(() => useAutosave(save));
    act(() => result.current.queue("a"));
    await act(async () => void result.current.flush());
    await act(async () => calls[0].reject());
    act(() => result.current.queue("b"));
    await act(async () => void result.current.flush());
    await act(async () => calls[1].resolve());
    expect(result.current.status).toBe("saved");
  });

  it("sends a waiting edit when the page is left, even after a failed save", async () => {
    const { save, calls } = manualSave();
    const { result, unmount } = renderHook(() => useAutosave(save));
    act(() => result.current.queue("a"));
    await act(async () => void result.current.flush());
    await act(async () => calls[0].reject());

    unmount();
    expect(calls.map((c) => c.value)).toEqual(["a", "a"]);
  });

  it("sends a waiting edit when the tab is closed", async () => {
    const { save } = manualSave();
    const { result } = renderHook(() => useAutosave(save));
    act(() => result.current.queue("typing"));
    act(() => void window.dispatchEvent(new Event("pagehide")));
    expect(save).toHaveBeenCalledWith("typing");
  });
});
