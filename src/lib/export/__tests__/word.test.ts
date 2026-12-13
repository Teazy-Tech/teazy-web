import mammoth from "mammoth";
import { describe, expect, it } from "vitest";
import { buildLessonDocx } from "../word";

describe("buildLessonDocx", () => {
  it("writes an editable Word file with real headings, lists and bold", async () => {
    const blob = await buildLessonDocx({
      title: "Photosynthesis",
      subtitle: "Basic Science · JSS 1",
      markdown: [
        "## Objectives",
        "- Define **photosynthesis**",
        "1. Introduction",
        "2. Development",
        "Area = $\\pi r^2$",
      ].join("\n"),
    });

    const buffer = Buffer.from(await blob.arrayBuffer());
    const { value: html } = await mammoth.convertToHtml(
      { buffer },
      { styleMap: ["p[style-name='Title'] => h1:fresh"] },
    );

    expect(html).toContain("<h1>Photosynthesis</h1>");
    expect(html).toContain("Basic Science · JSS 1");
    expect(html).toContain("<h2>Objectives</h2>");
    expect(html).toContain("<ul><li>Define <strong>photosynthesis</strong></li></ul>");
    expect(html).toContain("<ol><li>Introduction</li><li>Development</li></ol>");
    expect(html).toContain("Area = π r²");
  });

  it("puts a page break between the questions and the answer key", async () => {
    const blob = await buildLessonDocx({
      title: "Quiz",
      markdown: ["Questions", "<!-- pagebreak -->", "Answer key"].join("\n"),
    });
    const { value: html } = await mammoth.convertToHtml(
      { buffer: Buffer.from(await blob.arrayBuffer()) },
      { styleMap: ["br[type='page'] => hr.page-break"] },
    );
    expect(html).toMatch(/Questions[\s\S]*<hr class="page-break" \/>[\s\S]*Answer key/);
  });
});
