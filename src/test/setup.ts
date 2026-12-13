import "@testing-library/jest-dom/vitest";
import { cleanup, configure } from "@testing-library/react";
import { afterEach } from "vitest";

// Many test files render big forms at once, so on a busy machine "findBy" and "waitFor" need
// more than their 1 s default; a real failure still fails, only later.
configure({ asyncUtilTimeout: 5000 });

// Vitest runs without globals, so Testing Library can't register its own cleanup.
afterEach(() => cleanup());

// Browser APIs that Radix and cmdk use but jsdom doesn't implement.
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver ??= ResizeObserverStub as unknown as typeof ResizeObserver;
Element.prototype.scrollIntoView ??= function scrollIntoView() {};
Element.prototype.hasPointerCapture ??= () => false;
Element.prototype.releasePointerCapture ??= () => {};
