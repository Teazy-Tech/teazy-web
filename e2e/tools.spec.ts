import { expect, test, type Page } from "@playwright/test";

// QA-01 (signed-out journeys). Visitors can open every tool and fill in its
// form; pressing the button asks them to sign in and keeps what they typed.
// No cookies, so nobody is signed in and Supabase is never asked for a session.

// Not listed yet: /videos (AI-17) and /simplifier (AI-16) are built, but the
// simplifier has no Subject field, which `chooseTeachingContext` always fills;
// /assessment/bulk (WEB-17) has no page yet. Add each when its journey fits.
const TOOLS = [
  {
    path: "/lessons",
    heading: "Lesson notes",
    submit: "Create lesson note",
    field: /^Topic/,
    connected: true,
  },
  {
    path: "/quizzes",
    heading: "Quiz generator",
    submit: "Create quiz",
    field: /^Lesson notes/,
    connected: true,
  },
  {
    path: "/worksheets",
    heading: "Worksheet designer",
    submit: "Create worksheet",
    field: /^Topic/,
    connected: true,
  },
  {
    path: "/slides",
    heading: "Presentation slides",
    submit: "Create slides",
    field: /^Topic/,
    connected: true,
  },
  {
    path: "/rubrics",
    heading: "Rubric generator",
    submit: "Create rubric",
    field: /^Assignment\b(?! type)/,
    connected: true,
  },
];

// The API isn't live, so the test answers `GET /curricula` itself, in the
// shape of the API contract.
async function stubCurricula(page: Page) {
  await page.route("**/curricula", (route) =>
    route.fulfill({
      headers: { "Access-Control-Allow-Origin": "*" },
      json: {
        data: [
          {
            id: "nigeria-nerdc",
            name: "Nigeria (NERDC)",
            classLevels: ["JSS 1"],
            subjects: ["Basic Science"],
          },
        ],
      },
    }),
  );
}

/** Choosing from the curriculum list also proves the page has hydrated. */
async function chooseTeachingContext(page: Page) {
  const curriculum = page.getByRole("combobox", { name: /^Curriculum/ });
  await expect(curriculum.locator("option", { hasText: "Nigeria (NERDC)" })).toBeAttached({
    timeout: 30_000,
  });
  await curriculum.selectOption("nigeria-nerdc");
  await page.getByRole("combobox", { name: /^Class/ }).selectOption("JSS 1");
  await page.getByRole("combobox", { name: /^Subject/ }).click();
  await page.getByRole("option", { name: "Basic Science" }).click();
}

async function expectNoSidewaysScroll(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

const storedAction = (page: Page) =>
  page.evaluate(() => window.sessionStorage.getItem("teazy_pending_action"));

test.beforeEach(async ({ page }) => {
  test.slow(); // first compile of each route under `pnpm dev`
  await stubCurricula(page);
});

for (const tool of TOOLS) {
  test.describe(tool.path, () => {
    test("opens for visitors and fits a small phone", async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 780 });
      const response = await page.goto(tool.path);
      expect(response?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1, name: tool.heading })).toBeVisible();
      if ("connected" in tool) await expect(page.getByText("Coming soon")).toBeHidden();
      else await expect(page.getByText("Coming soon")).toBeVisible();
      await expectNoSidewaysScroll(page);
    });

    test("asks a visitor to sign in and keeps what they typed", async ({ page }) => {
      await page.goto(tool.path);
      await chooseTeachingContext(page);
      const field = page.getByRole("textbox", { name: tool.field });
      await field.fill("Photosynthesis in plants");
      await page.getByRole("button", { name: tool.submit }).click();

      const dialog = page.getByRole("dialog", { name: "Sign in to continue" });
      await expect(dialog).toBeVisible({ timeout: 30_000 });
      await expect(dialog.getByRole("button", { name: "Continue with Google" })).toBeVisible();
      // Saved for the Google redirect, which leaves the page.
      expect(await storedAction(page)).toContain("Photosynthesis in plants");

      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
      await expect(field).toHaveValue("Photosynthesis in plants");
    });
  });
}

test("mark a script takes a page and asks a visitor to sign in", async ({ page }) => {
  await page.goto("/assessment");
  await chooseTeachingContext(page);
  await page
    .getByLabel(/Script pages/)
    .first()
    .setInputFiles({
      name: "page1.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("%PDF-1.4\n%%EOF"),
    });
  await expect(page.getByRole("button", { name: "Remove file 1, page1.pdf" })).toBeVisible();
  await page.getByRole("button", { name: "Mark script" }).click();
  await expect(page.getByRole("dialog", { name: "Sign in to continue" })).toBeVisible({
    timeout: 30_000,
  });
});

test("an empty tool form says what is missing instead of asking to sign in", async ({ page }) => {
  await page.goto("/lessons");
  await chooseTeachingContext(page);
  await page.getByRole("button", { name: "Create lesson note" }).click();
  await expect(
    page.getByRole("alert", { name: "We couldn't create your lesson note" }),
  ).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("every personal page sends visitors to sign-in", async ({ page }) => {
  for (const path of ["/dashboard", "/workspace", "/account"]) {
    await page.goto(path);
    await expect(page).toHaveURL(`/sign-in?next=${encodeURIComponent(path)}`);
  }
});
