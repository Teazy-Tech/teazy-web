import { act } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { Provider } from "react-redux";
import { describe, expect, it, vi } from "vitest";
import { makeStore } from "@/store/makeStore";
import { DashboardHome } from "..";

const teacher = { id: "u1", email: "teacher@example.com" };

describe("session-dependent markup", () => {
  it("hydrates cleanly when the session arrives before hydration", async () => {
    // The server never knows the session.
    const serverHtml = renderToString(
      <Provider store={makeStore()}>
        <DashboardHome />
      </Provider>,
    );
    expect(serverHtml).not.toContain(teacher.email);

    // In the browser the auth client reported first.
    const container = document.createElement("div");
    container.innerHTML = serverHtml;
    document.body.append(container);
    const clientStore = makeStore({ session: { status: "signedIn", user: teacher } });
    const onRecoverableError = vi.fn();
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    await act(async () => {
      hydrateRoot(
        container,
        <Provider store={clientStore}>
          <DashboardHome />
        </Provider>,
        { onRecoverableError },
      );
    });

    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(consoleError).not.toHaveBeenCalled();
    // Right after hydration the real session shows.
    expect(container.textContent).toContain(`Signed in as ${teacher.email}`);
    consoleError.mockRestore();
    container.remove();
  });
});
