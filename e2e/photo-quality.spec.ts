import { expect, test, type Page } from "@playwright/test";

// WEB-16. A teacher photographing a script is told about a page the AI will
// struggle to read while retaking it is still easy. Runs signed out: the check
// happens in the browser, before anything is uploaded.

type Look = { blur?: number; brightness?: number };

/** A ruled page of handwriting-like text, drawn in the browser and returned as PNG bytes. */
async function pagePhoto(page: Page, look: Look = {}): Promise<Buffer> {
  const dataUrl = await page.evaluate(({ blur = 0, brightness = 1 }) => {
    const [w, h] = [1600, 2200];
    const paper = document.createElement("canvas");
    paper.width = w;
    paper.height = h;
    const p = paper.getContext("2d")!;
    p.fillStyle = "#fdfcf7";
    p.fillRect(0, 0, w, h);
    p.strokeStyle = "#9bb";
    p.lineWidth = 2;
    for (let y = 140; y < h; y += 90) {
      p.beginPath();
      p.moveTo(60, y);
      p.lineTo(w - 60, y);
      p.stroke();
    }
    p.fillStyle = "#1a1a2e";
    p.font = '46px "Comic Sans MS", cursive';
    const lines = [
      "1. (a) Solve 3x + 5 = 20, so x = 5",
      "(b) Area = 1/2 x base x height = 24 cm2",
      "2. Photosynthesis needs light, water and CO2",
      "3. The speed v = d / t = 120 / 4 = 30 m/s",
    ];
    for (let i = 0; i < 20; i++) p.fillText(lines[i % lines.length], 70, 125 + i * 90);
    const out = document.createElement("canvas");
    out.width = w;
    out.height = h;
    const o = out.getContext("2d")!;
    o.filter = `blur(${blur}px) brightness(${brightness})`;
    o.drawImage(paper, 0, 0);
    return out.toDataURL("image/png");
  }, look);
  return Buffer.from(dataUrl.split(",")[1], "base64");
}

const upload = (page: Page, files: { name: string; buffer: Buffer }[]) =>
  page
    .getByLabel(/Script pages/)
    .first()
    .setInputFiles(files.map((f) => ({ name: f.name, mimeType: "image/png", buffer: f.buffer })));

test.beforeEach(() => {
  test.slow(); // first compile of the route under `pnpm dev`, and decoding large photos
});

test("a blurry or dark page is flagged by its position; a clear one is not", async ({ page }) => {
  await page.goto("/assessment");
  const clear = await pagePhoto(page);
  const blurry = await pagePhoto(page, { blur: 4 });
  const dark = await pagePhoto(page, { brightness: 0.3 });

  await upload(page, [
    { name: "page1.png", buffer: clear },
    { name: "page2.png", buffer: blurry },
    { name: "page3.png", buffer: dark },
  ]);

  // Every page is still added: the check is advice, not a block.
  for (const n of [1, 2, 3]) {
    await expect(page.getByRole("button", { name: new RegExp(`^Remove file ${n},`) })).toBeVisible({
      timeout: 60_000,
    });
  }
  await expect(page.getByText("Page 2:")).toBeVisible();
  await expect(page.getByText(/Looks blurry/)).toBeVisible();
  await expect(page.getByText("Page 3:")).toBeVisible();
  await expect(page.getByText(/Looks dark/)).toBeVisible();
  await expect(page.getByText("Page 1:")).toHaveCount(0);
  await expect(page.getByText(/2 photos may be hard to read/)).toBeAttached();
});

test("removing the flagged page removes its warning", async ({ page }) => {
  await page.goto("/assessment");
  await upload(page, [{ name: "page1.png", buffer: await pagePhoto(page, { blur: 4 }) }]);
  await expect(page.getByText(/Looks blurry/)).toBeVisible({ timeout: 60_000 });

  await page.getByRole("button", { name: /^Remove file 1,/ }).click();
  await expect(page.getByText(/Looks blurry/)).toHaveCount(0);
});
