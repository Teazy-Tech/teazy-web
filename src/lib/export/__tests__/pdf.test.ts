import { inflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { buildLessonPdf, pdfSafe } from "../pdf";

/** The PDF's page content with every compressed stream inflated. */
async function pdfText(blob: Blob) {
  const bytes = Buffer.from(await blob.arrayBuffer());
  const raw = bytes.toString("latin1");
  let content = raw;
  const stream = /stream\r?\n/g;
  let match: RegExpExecArray | null;
  while ((match = stream.exec(raw))) {
    const start = match.index + match[0].length;
    const end = raw.indexOf("endstream", start);
    try {
      content += inflateSync(bytes.subarray(start, end)).toString("latin1");
    } catch {
      // Not a deflated stream.
    }
  }
  return { raw, content };
}

const lesson = {
  title: "Photosynthesis",
  subtitle: "Basic Science · JSS 1 · NERDC",
  markdown: [
    "## Objectives",
    "- Define **photosynthesis**",
    "1. Introduction",
    "Light energy is $\\geq$ zero.",
  ].join("\n"),
};

describe("buildLessonPdf", () => {
  it("writes the lesson as selectable text, not an image", async () => {
    const { raw, content } = await pdfText(buildLessonPdf(lesson));
    expect(raw.startsWith("%PDF-")).toBe(true);
    expect(raw).not.toContain("/Subtype /Image");
    for (const text of [
      "Photosynthesis",
      "Objectives",
      "Define",
      "photosynthesis",
      "Introduction",
    ]) {
      expect(content).toContain(`(${text}) Tj`);
    }
    expect(content).toContain("Helvetica-Bold");
    expect(content).toContain("(Page 1 of 1) Tj");
  });

  it("breaks long notes across numbered pages", async () => {
    const long = Array.from({ length: 120 }, (_, i) => `Paragraph ${i + 1} of the lesson.`);
    const { raw, content } = await pdfText(
      buildLessonPdf({ title: "Long lesson", markdown: long.join("\n") }),
    );
    const pages = raw.match(/\/Type \/Page\b/g)?.length ?? 0;
    expect(pages).toBeGreaterThan(1);
    expect(content).toContain(`(Page ${pages} of ${pages}) Tj`);
    expect(content).toContain("(120) Tj");
  });
});

describe("pdfSafe", () => {
  it("spells out symbols the built-in PDF font can't draw", () => {
    expect(pdfSafe("x ≤ 5, √2, π, ₦500 → done")).toBe("x <= 5, sqrt2, pi, N500 -> done");
  });

  it("keeps an accent typed as a letter plus a combining mark", () => {
    expect(pdfSafe("café résumé")).toBe("café résumé");
  });

  it("keeps Windows-1252 characters such as × ÷ ° and curly quotes", () => {
    expect(pdfSafe("3 × 4 ÷ 2 = 6° “ok” – •")).toBe("3 × 4 ÷ 2 = 6° “ok” – •");
  });

  it("starts the answer key on a new page at a page break, and never adds a blank page", async () => {
    const marked = {
      title: "Quiz",
      markdown: "Questions\n<!-- pagebreak -->\n<!-- pagebreak -->\nAnswer key",
    };
    const { content } = await pdfText(buildLessonPdf(marked));
    expect(content).toContain("(Page 1 of 2) Tj");
    expect(content).toContain("(Page 2 of 2) Tj");
    expect(content).not.toContain("of 3) Tj");
  });
});
