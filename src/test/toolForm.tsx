import { screen, waitFor } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import type { ReactElement } from "react";
import { expect } from "vitest";
import { TOOL_NOT_CONNECTED_MESSAGE } from "@/components/layout";
import type { GateFeature } from "@/store/slices/pendingAction";
import { SAVED_TEACHING_CONTEXT, TEACHER } from "./api";
import { renderWithStore } from "./render";

/**
 * Shared checks for a tool form that isn't connected to its API yet. The test
 * file must mock `next/navigation` and `@/lib/supabase/token` and call
 * `stubApi` with curricula (see features/lessons/__tests__).
 */
export interface ToolFormCase {
  ui: ReactElement;
  feature: GateFeature;
  submit: string;
  /** Fills the tool's own required fields (teaching context is pre-filled). */
  fill: (user: UserEvent) => Promise<void>;
  /** A required-field message shown when the form is sent empty. */
  emptyError: string;
  /** Whether typed values survive sign-in (false when the form has files). */
  resumes?: boolean;
}

function setup(ui: ReactElement, signedIn: boolean) {
  return renderWithStore(ui, {
    preloadedState: {
      session: signedIn
        ? { status: "signedIn", user: TEACHER }
        : { status: "signedOut", user: null },
      teachingContext: SAVED_TEACHING_CONTEXT,
    },
  });
}

async function waitForTeachingContext() {
  await waitFor(() =>
    expect(screen.getByRole("combobox", { name: /curriculum/i })).toHaveValue("nigeria-nerdc"),
  );
  await waitFor(() =>
    expect(screen.getByRole("combobox", { name: /class/i })).toHaveValue("JSS 1"),
  );
}

export async function expectValidates(c: ToolFormCase) {
  const user = userEvent.setup();
  setup(c.ui, true);
  await user.click(screen.getByRole("button", { name: c.submit }));
  expect(await screen.findByText(c.emptyError)).toBeInTheDocument();
}

export async function expectGatesVisitors(c: ToolFormCase) {
  const user = userEvent.setup();
  const { store } = setup(c.ui, false);
  await waitForTeachingContext();
  await c.fill(user);
  await user.click(screen.getByRole("button", { name: c.submit }));
  await waitFor(() => expect(store.getState().ui.openModal).toBe("authGate"));
  expect(store.getState().pendingAction.action).toMatchObject({
    feature: c.feature,
    autoSubmit: c.resumes ?? true,
  });
}

export async function expectNotConnectedMessage(c: ToolFormCase) {
  const user = userEvent.setup();
  setup(c.ui, true);
  await waitForTeachingContext();
  await c.fill(user);
  await user.click(screen.getByRole("button", { name: c.submit }));
  expect(await screen.findByText(TOOL_NOT_CONNECTED_MESSAGE)).toBeInTheDocument();
}
