import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { API_CURRICULA, stubApi } from "@/test/api";
import { renderWithStore } from "@/test/render";
import { Form, TeachingContextFields, useCurricula } from "..";

vi.mock("@/lib/supabase/token", () => ({
  getAccessToken: vi.fn(async () => null),
  refreshAccessToken: vi.fn(async () => null),
}));

const schema = z.object({
  curriculumId: z.string(),
  classLevel: z.string(),
  subjectId: z.string(),
});

/** What every tool form does: ask for the curricula, pass them to the fields. */
function Fields() {
  const { curricula } = useCurricula();
  return (
    <Form
      schema={schema}
      initialValues={{ curriculumId: "", classLevel: "", subjectId: "" }}
      onSubmit={() => {}}
    >
      <TeachingContextFields curricula={curricula} />
    </Form>
  );
}

afterEach(() => vi.unstubAllGlobals());

describe("TeachingContextFields while the curricula load", () => {
  it("says it is loading and turns the dropdown on when the list arrives", async () => {
    let answer!: () => void;
    vi.stubGlobal(
      "fetch",
      vi.fn(
        () =>
          new Promise<Response>((resolve) => {
            answer = () =>
              resolve(
                new Response(JSON.stringify({ data: API_CURRICULA }), {
                  headers: { "Content-Type": "application/json" },
                }),
              );
          }),
      ),
    );
    renderWithStore(<Fields />);

    const curriculum = await screen.findByRole("combobox", { name: /^Curriculum/ });
    expect(curriculum).toBeDisabled();
    expect(screen.getByRole("option", { name: "Loading curricula…" })).toBeInTheDocument();

    await act(async () => answer());
    await waitFor(() => expect(curriculum).toBeEnabled());
    expect(screen.getByRole("option", { name: "Nigeria (NERDC)" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "Loading curricula…" })).toBeNull();
  });

  it("offers a retry when the list can't be loaded", async () => {
    stubApi({ "/curricula": { status: 500, body: { error: { code: "INTERNAL", message: "x" } } } });
    renderWithStore(<Fields />);

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("We couldn't load the curricula.");

    const fetchMock = stubApi({ "/curricula": { body: { data: API_CURRICULA } } });
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));

    await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(await screen.findByRole("option", { name: "Nigeria (NERDC)" })).toBeInTheDocument();
  });
});
