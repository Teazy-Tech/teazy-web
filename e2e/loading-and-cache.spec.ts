import { expect, test, type Page, type Route } from "@playwright/test";

// Slow and failing servers, and repeat requests (QA-01). The API's host puts it
// to sleep when idle, so the first request after a quiet spell can be slow:
// the page must say what it is waiting for, and must not ask for the same
// answer twice. Runs signed out, answering `GET /curricula` itself.

const CURRICULA = {
  data: [
    {
      id: "nigeria-nerdc",
      name: "Nigeria (NERDC)",
      classLevels: ["JSS 1"],
      subjects: ["Basic Science"],
    },
  ],
};

const CORS = { "Access-Control-Allow-Origin": "*" };

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Answers `GET /curricula` after `delayMs` and counts the requests it gets. */
async function serveCurricula(
  page: Page,
  { delayMs = 0, handler }: { delayMs?: number; handler?: (route: Route) => Promise<void> } = {},
) {
  const requests = { count: 0 };
  await page.route("**/curricula", async (route) => {
    requests.count += 1;
    if (handler) return handler(route);
    await wait(delayMs);
    await route.fulfill({ headers: CORS, json: CURRICULA });
  });
  return requests;
}

const curriculum = (page: Page) => page.getByRole("combobox", { name: /^Curriculum/ });
const nerdc = (page: Page) => curriculum(page).locator("option", { hasText: "Nigeria (NERDC)" });

/** Goes to another tool by its link, opening "All tools" first on a phone if needed. */
async function openTool(page: Page, href: string) {
  const link = page.locator(`a[href="${href}"]:visible`).first();
  if ((await link.count()) === 0) {
    await page.getByRole("button", { name: "All tools" }).click();
    await page.getByRole("dialog").locator(`a[href="${href}"]`).click();
  } else {
    // `pnpm dev` floats Next's dev indicator over the phone's bottom bar and it takes a real
    // click; a dispatched one reaches the link either way (CI runs the production build).
    await link.dispatchEvent("click");
  }
  await expect(page).toHaveURL(new RegExp(`${href}$`));
}

test.beforeEach(() => {
  test.slow(); // first compile of each route under `pnpm dev`
});

test("the curriculum list says it is loading, then fills in", async ({ page }) => {
  await serveCurricula(page, { delayMs: 1500 });
  await page.goto("/lessons");

  await expect(curriculum(page)).toBeDisabled();
  await expect(
    curriculum(page).locator("option", { hasText: "Loading curricula…" }),
  ).toBeAttached();

  await expect(nerdc(page)).toBeAttached({ timeout: 30_000 });
  await expect(curriculum(page)).toBeEnabled();
  await expect(curriculum(page).locator("option", { hasText: "Loading curricula…" })).toHaveCount(
    0,
  );
});

test("a curriculum list that fails can be tried again", async ({ page }) => {
  let failing = true;
  await serveCurricula(page, {
    handler: async (route) => {
      if (failing) {
        return route.fulfill({
          status: 500,
          headers: CORS,
          json: { error: { code: "INTERNAL", message: "Something went wrong." } },
        });
      }
      return route.fulfill({ headers: CORS, json: CURRICULA });
    },
  });
  await page.goto("/lessons");

  const alert = page.getByRole("alert").filter({ hasText: "We couldn't load the curricula." });
  await expect(alert).toBeVisible({ timeout: 30_000 });

  failing = false;
  await alert.getByRole("button", { name: "Try again" }).click();
  await expect(nerdc(page)).toBeAttached({ timeout: 30_000 });
  await expect(alert).toBeHidden();
});

test("moving between tools doesn't ask for the curricula again", async ({ page }) => {
  const requests = await serveCurricula(page);
  await page.goto("/lessons");
  await expect(nerdc(page)).toBeAttached({ timeout: 30_000 });

  await openTool(page, "/quizzes");
  await expect(nerdc(page)).toBeAttached();
  await openTool(page, "/lessons");
  await expect(nerdc(page)).toBeAttached();

  expect(requests.count).toBe(1);
});

test("a slow server gets a notice that goes away when it answers", async ({ page }) => {
  await serveCurricula(page, { delayMs: 6000 });
  await page.goto("/lessons");

  const notice = page.getByRole("status").filter({ hasText: "Still connecting to Teazy" });
  await expect(notice).toBeHidden(); // not at once: a fast request never shows it
  await expect(notice).toBeVisible({ timeout: 10_000 });

  await expect(nerdc(page)).toBeAttached({ timeout: 30_000 });
  await expect(notice).toBeHidden();
});
