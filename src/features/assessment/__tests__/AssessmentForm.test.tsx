import { screen, waitFor } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { API_CURRICULA, SAVED_TEACHING_CONTEXT, stubApi, TEACHER } from "@/test/api";
import { renderWithStore } from "@/test/render";
import { expectGatesVisitors, expectValidates, type ToolFormCase } from "@/test/toolForm";
import { AssessmentForm } from "..";

const router = vi.hoisted(() => ({ replace: vi.fn() }));
const toasts = vi.hoisted(() => ({ error: vi.fn(), success: vi.fn() }));
vi.mock("next/navigation", () => ({
  usePathname: () => "/assessment",
  useRouter: () => router,
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("sonner", () => ({ toast: toasts }));
vi.mock("@/lib/supabase/token", () => ({
  getAccessToken: vi.fn(async () => null),
  refreshAccessToken: vi.fn(async () => null),
}));
// Photos are compressed on the phone; the test only needs a File back.
vi.mock("@/lib/image/compress", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/image/compress")>()),
  compressImage: vi.fn(async (file: File) => file),
}));

beforeEach(() => {
  router.replace.mockReset();
  toasts.error.mockReset();
  stubApi({ "/curricula": { body: { data: API_CURRICULA } } });
});

// Each file holds its own name: Node's FormData drops the name of a jsdom File, a browser keeps it.
const page = (name: string) => new File([name], name, { type: "image/jpeg" });

async function addPages(user: UserEvent, ...names: string[]) {
  const input = screen.getByLabelText(/script pages/i) as HTMLInputElement;
  await user.upload(input, names.map(page));
  await screen.findByRole("button", {
    name: `Remove file ${names.length}, ${names[names.length - 1]}`,
  });
}

const c: ToolFormCase = {
  ui: <AssessmentForm />,
  feature: "assessment",
  submit: "Upload script",
  fill: (user) => addPages(user, "page1.jpg"),
  emptyError: "Add at least one page of the script",
  // Files can't survive the sign-in redirect, so the action doesn't auto-submit.
  resumes: false,
};

/** Answers the assessment calls and records what was sent, one entry per request. */
function stubAssessments({ failPage }: { failPage?: string } = {}) {
  const calls: { key: string; body?: unknown; file?: string }[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: Request) => {
      const path = new URL(input.url).pathname.replace(/^\/api\/v1/, "");
      const key = `${input.method} ${path}`;
      const json = (status: number, body: unknown) =>
        new Response(JSON.stringify(body), {
          status,
          headers: { "Content-Type": "application/json" },
        });
      if (key === "GET /curricula") return json(200, { data: API_CURRICULA });
      if (key === "POST /assessments") {
        calls.push({ key, body: await input.clone().json() });
        return json(201, { data: { id: "a1" } });
      }
      if (key === "POST /assessments/a1/pages") {
        const file = await ((await input.clone().formData()).get("file") as File).text();
        calls.push({ key, file });
        return file === failPage
          ? json(500, { error: { code: "INTERNAL", message: "Something went wrong." } })
          : json(202, { data: [] });
      }
      return json(501, { error: { code: "NOT_IMPLEMENTED" } });
    }),
  );
  return calls;
}

async function submitSignedIn(...names: string[]) {
  const user = userEvent.setup();
  renderWithStore(<AssessmentForm />, {
    preloadedState: {
      session: { status: "signedIn", user: TEACHER },
      teachingContext: SAVED_TEACHING_CONTEXT,
    },
  });
  await waitFor(() =>
    expect(screen.getByRole("combobox", { name: /class/i })).toHaveValue("JSS 1"),
  );
  await addPages(user, ...names);
  await user.click(screen.getByRole("button", { name: "Upload script" }));
}

describe("AssessmentForm", () => {
  it("asks for the script pages", () => expectValidates(c));
  it("opens sign-in for visitors without auto-submitting", () => expectGatesVisitors(c));

  it("creates the script, sends each page in its own request, then opens the script", async () => {
    const calls = stubAssessments();
    await submitSignedIn("page1.jpg", "page2.jpg", "page3.jpg");

    await waitFor(() =>
      expect(router.replace).toHaveBeenCalledWith("/assessment?id=a1", { scroll: false }),
    );
    expect(calls.map((x) => x.key)).toEqual([
      "POST /assessments",
      "POST /assessments/a1/pages",
      "POST /assessments/a1/pages",
      "POST /assessments/a1/pages",
    ]);
    expect(calls.filter((x) => x.file).map((x) => x.file)).toEqual([
      "page1.jpg",
      "page2.jpg",
      "page3.jpg",
    ]);
    expect(calls[0].body).toMatchObject({
      subject: "Basic Science",
      classLevel: "JSS 1",
      curriculum: "Nigeria (NERDC)",
      subjectProfile: "sciences",
      markingStyle: "standard",
    });
  });

  it("opens the script even when one page fails, and says which need sending again", async () => {
    const calls = stubAssessments({ failPage: "page2.jpg" });
    await submitSignedIn("page1.jpg", "page2.jpg");

    await waitFor(() =>
      expect(router.replace).toHaveBeenCalledWith("/assessment?id=a1", { scroll: false }),
    );
    expect(calls.filter((x) => x.file)).toHaveLength(2);
    expect(toasts.error).toHaveBeenCalledWith(expect.stringMatching(/1 page didn't upload/));
  });

  it("shows why the script couldn't be created and stays on the form", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: Request) =>
        new URL(input.url).pathname.endsWith("/curricula")
          ? new Response(JSON.stringify({ data: API_CURRICULA }), {
              headers: { "Content-Type": "application/json" },
            })
          : new Response(
              JSON.stringify({
                error: { code: "QUOTA_EXCEEDED", message: "You've used all 2 scripts this month." },
              }),
              {
                status: 429,
                headers: { "Content-Type": "application/json" },
              },
            ),
      ),
    );
    await submitSignedIn("page1.jpg");

    expect(await screen.findByText("You've used all 2 scripts this month.")).toBeInTheDocument();
    expect(router.replace).not.toHaveBeenCalled();
  });
});
