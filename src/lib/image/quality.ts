/**
 * Photo quality checks for script pages (WEB-16). A page the AI can't read
 * leads to a wrong mark, so the teacher is told on the phone, before upload,
 * while retaking the photo is still easy. The checks are advice: they never
 * block an upload.
 *
 * The measurements work on a grey copy of the photo, at a fixed width so the
 * same photo gives the same answer on any phone.
 */
export type PhotoIssue = "blurry" | "dark" | "washed-out" | "low-resolution";

export interface PhotoMeasurements {
  width: number;
  height: number;
  /**
   * Edge detail (variance of the Laplacian) relative to how much the ink stands
   * out (contrast squared). Dividing by contrast keeps a faint but crisp page
   * from reading as blurry, and a heavily blurred one from reading as faint.
   */
  sharpness: number;
  /** Mean grey level, 0 (black) to 255 (white). */
  brightness: number;
  /** Standard deviation of the grey levels: how far ink stands out from paper. */
  contrast: number;
}

export const PHOTO_ISSUE_TEXT: Record<PhotoIssue, string> = {
  blurry: "Looks blurry. Hold the phone steady and retake it.",
  dark: "Looks dark. Retake it in better light.",
  "washed-out": "Looks faint or empty. Move closer and check the writing shows.",
  "low-resolution": "Too small to read clearly. Retake it closer, or upload the original.",
};

/** Long edge of the grey copy that is measured. */
export const ANALYSIS_WIDTH = 800;

/** Below this many pixels on the long edge, handwriting can't be read reliably. */
export const MIN_LONG_EDGE = 1000;
/** Mean grey level under which a page is too dark to read. */
export const DARK_BELOW = 100;
/** Grey-level spread under which the ink barely differs from the paper. */
export const FLAT_BELOW = 17;
/**
 * Sharpness under which strokes have lost their edges. Measured on generated
 * pages: crisp 3.8–6, a 1.5 px blur 1.5 (still readable), a 3 px blur 0.2.
 */
export const BLURRY_BELOW = 1;

/** Measurements from a grey image: one 0–255 value per pixel, row by row. */
export function measureGrey(
  grey: ArrayLike<number>,
  width: number,
  height: number,
): Pick<PhotoMeasurements, "sharpness" | "brightness" | "contrast"> {
  const count = width * height;
  let sum = 0;
  for (let i = 0; i < count; i++) sum += grey[i];
  const brightness = count > 0 ? sum / count : 0;

  let spread = 0;
  for (let i = 0; i < count; i++) spread += (grey[i] - brightness) ** 2;
  const contrast = count > 0 ? Math.sqrt(spread / count) : 0;

  let lapSum = 0;
  let lapSquares = 0;
  let n = 0;
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x;
      const lap = 4 * grey[i] - grey[i - 1] - grey[i + 1] - grey[i - width] - grey[i + width];
      lapSum += lap;
      lapSquares += lap * lap;
      n++;
    }
  }
  const mean = n > 0 ? lapSum / n : 0;
  const lapVariance = n > 0 ? lapSquares / n - mean * mean : 0;
  const sharpness = lapVariance / Math.max(contrast * contrast, 1);
  return { sharpness, brightness, contrast };
}

/**
 * What is wrong with a photo, worst first. A dark or faint page is reported on
 * its own, because blur can't be judged when there is nothing to see.
 */
export function issuesFor(m: PhotoMeasurements): PhotoIssue[] {
  const issues: PhotoIssue[] = [];
  if (Math.max(m.width, m.height) < MIN_LONG_EDGE) issues.push("low-resolution");
  if (m.brightness < DARK_BELOW) issues.push("dark");
  else if (m.contrast < FLAT_BELOW) issues.push("washed-out");
  else if (m.sharpness < BLURRY_BELOW) issues.push("blurry");
  // A blur this heavy also flattens the contrast, so it is told apart by its edges, not its spread.
  if (
    !issues.includes("blurry") &&
    m.contrast < FLAT_BELOW + 5 &&
    m.sharpness < BLURRY_BELOW / 10
  ) {
    issues.push("blurry");
  }
  return issues;
}

/**
 * Measures a photo in the browser. Returns `null` for anything that isn't an
 * image the browser can decode (PDFs, some HEIC files), so those are simply
 * not checked.
 */
export async function checkPhotoQuality(file: File): Promise<PhotoIssue[] | null> {
  if (!file.type.startsWith("image/")) return null;
  if (typeof createImageBitmap !== "function" || typeof document === "undefined") return null;
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const { width, height } = bitmap;
    const scale = Math.min(1, ANALYSIS_WIDTH / Math.max(width, height));
    const w = Math.max(3, Math.round(width * scale));
    const h = Math.max(3, Math.round(height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) {
      bitmap.close();
      return null;
    }
    ctx.drawImage(bitmap, 0, 0, w, h);
    bitmap.close();
    const { data } = ctx.getImageData(0, 0, w, h);
    const grey = new Uint8ClampedArray(w * h);
    for (let i = 0; i < grey.length; i++) {
      grey[i] = 0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2];
    }
    return issuesFor({ width, height, ...measureGrey(grey, w, h) });
  } catch {
    return null;
  }
}
