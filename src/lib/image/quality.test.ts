import { describe, expect, it } from "vitest";
import {
  BLURRY_BELOW,
  checkPhotoQuality,
  issuesFor,
  measureGrey,
  type PhotoMeasurements,
} from "./quality";

const SIZE = 64;

/** Paper with dark ink strokes: vertical bars two pixels wide. */
function page({ paper = 245, ink = 30, soften = 0 } = {}) {
  const grey = new Float64Array(SIZE * SIZE);
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) grey[y * SIZE + x] = x % 8 < 2 ? ink : paper;
  }
  // Each pass averages a pixel with its horizontal neighbours: a blur.
  for (let pass = 0; pass < soften; pass++) {
    const copy = Float64Array.from(grey);
    for (let y = 0; y < SIZE; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        grey[i] = (copy[i - 1] + copy[i] + copy[i + 1]) / 3;
      }
    }
  }
  return grey;
}

const measured = (grey: ArrayLike<number>, long = 1600): PhotoMeasurements => ({
  width: long,
  height: Math.round(long * 1.3),
  ...measureGrey(grey, SIZE, SIZE),
});

describe("measureGrey", () => {
  it("finds a crisp page sharp, and the same page blurred less sharp", () => {
    const crisp = measureGrey(page(), SIZE, SIZE);
    const blurred = measureGrey(page({ soften: 6 }), SIZE, SIZE);
    expect(crisp.sharpness).toBeGreaterThan(BLURRY_BELOW);
    expect(blurred.sharpness).toBeLessThan(crisp.sharpness);
  });

  it("reports brightness and contrast", () => {
    const flat = measureGrey(new Array(SIZE * SIZE).fill(120), SIZE, SIZE);
    expect(flat.brightness).toBe(120);
    expect(flat.contrast).toBe(0);
    expect(measureGrey(page(), SIZE, SIZE).contrast).toBeGreaterThan(50);
  });

  it("copes with an empty image", () => {
    expect(measureGrey([], 0, 0)).toEqual({ sharpness: 0, brightness: 0, contrast: 0 });
  });
});

describe("issuesFor", () => {
  it("passes a crisp, well-lit, large page", () => {
    expect(issuesFor(measured(page()))).toEqual([]);
  });

  it("flags a blurred page as blurry", () => {
    expect(issuesFor(measured(page({ soften: 6 })))).toContain("blurry");
  });

  it("flags a dark page as dark only", () => {
    expect(issuesFor(measured(page({ paper: 70, ink: 5 })))).toEqual(["dark"]);
  });

  it("flags faint ink on paper as washed-out, not blurry", () => {
    expect(issuesFor(measured(page({ paper: 235, ink: 222 })))).toEqual(["washed-out"]);
  });

  it("flags a small photo whatever else is true", () => {
    expect(issuesFor(measured(page(), 700))).toEqual(["low-resolution"]);
  });

  it("calls an extreme blur blurry even though it flattens the contrast", () => {
    const m = { width: 1600, height: 2200, sharpness: 0.01, brightness: 240, contrast: 12 };
    expect(issuesFor(m)).toEqual(["washed-out", "blurry"]);
  });
});

describe("checkPhotoQuality", () => {
  it("leaves PDFs and unreadable files unchecked", async () => {
    const pdf = new File(["%PDF"], "script.pdf", { type: "application/pdf" });
    const broken = new File(["not an image"], "photo.jpg", { type: "image/jpeg" });
    expect(await checkPhotoQuality(pdf)).toBeNull();
    expect(await checkPhotoQuality(broken)).toBeNull();
  });
});
