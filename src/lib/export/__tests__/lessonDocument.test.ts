import { describe, expect, it } from "vitest";
import {
  exportFileName,
  latexToText,
  parseInline,
  parseLessonMarkdown,
  toPlainText,
} from "../lessonDocument";

describe("numbering and plain text", () => {
  it("numbers each list from 1, whatever the text says", () => {
    const labels = (md: string) =>
      parseLessonMarkdown(md).flatMap((b) => (b.type === "numbered" ? [b.label] : []));
    expect(labels("1. a\n1. b\n1. c")).toEqual(["1.", "2.", "3."]);
    expect(labels("3. a\n4. b\n\nText\n\n1. c")).toEqual(["1.", "2.", "1."]);
  });

  it("copies as readable text without Markdown symbols", () => {
    expect(toPlainText("# Title\n\nSome **bold** text\n\n- one\n- two\n\n1. first")).toBe(
      "Title\nSome bold text\n• one\n• two\n1. first",
    );
  });
});

describe("parseLessonMarkdown", () => {
  it("turns a lesson note into headings, lists and paragraphs", () => {
    const blocks = parseLessonMarkdown(
      [
        "# Photosynthesis",
        "",
        "## **Objectives**",
        "- Define photosynthesis",
        "* Name the **raw materials**",
        "1. Introduction",
        "2) Development",
        "---",
        "Plants make food using **sunlight**.",
      ].join("\r\n"),
    );

    expect(blocks).toEqual([
      { type: "heading", level: 1, runs: [{ text: "Photosynthesis", bold: true }] },
      { type: "heading", level: 2, runs: [{ text: "Objectives", bold: true }] },
      { type: "bullet", runs: [{ text: "Define photosynthesis", bold: false }] },
      {
        type: "bullet",
        runs: [
          { text: "Name the ", bold: false },
          { text: "raw materials", bold: true },
        ],
      },
      { type: "numbered", label: "1.", runs: [{ text: "Introduction", bold: false }] },
      { type: "numbered", label: "2.", runs: [{ text: "Development", bold: false }] },
      {
        type: "paragraph",
        runs: [
          { text: "Plants make food using ", bold: false },
          { text: "sunlight", bold: true },
          { text: ".", bold: false },
        ],
      },
    ]);
  });

  it("caps deep headings at level 3", () => {
    expect(parseLessonMarkdown("#### Step 1")).toEqual([
      { type: "heading", level: 3, runs: [{ text: "Step 1", bold: true }] },
    ]);
  });
});

describe("parseInline", () => {
  it("drops italics and code markers but keeps the words", () => {
    expect(parseInline("Use *careful* `observation`")).toEqual([
      { text: "Use careful observation", bold: false },
    ]);
  });

  it("writes inline and display maths as readable text", () => {
    expect(parseInline("Area = $\\pi r^2$ and $$\\frac{1}{2} \\times b \\times h$$")).toEqual([
      { text: "Area = π r² and 1/2 × b × h", bold: false },
    ]);
  });
});

describe("latexToText", () => {
  it.each([
    ["\\frac{a+b}{2}", "(a+b)/2"],
    ["\\sqrt{x^2 + y^2}", "√(x² + y²)"],
    ["90^\\circ", "90°"],
    ["x \\leq 5", "x ≤ 5"],
    ["10^{-3}", "10^(-3)"],
    ["6CO_{2} + 6H_2O \\rightarrow C_{6}H_{12}O_{6}", "6CO2 + 6H2O → C6H12O6"],
    ["x_{i}", "x_i"],
  ])("%s → %s", (latex, text) => {
    expect(latexToText(latex)).toBe(text);
  });
});

describe("exportFileName", () => {
  it("makes a safe file name from the lesson title", () => {
    expect(exportFileName("Photosynthesis (JSS 1): Part 2/3", "pdf")).toBe(
      "Photosynthesis-JSS-1-Part-2-3.pdf",
    );
    expect(exportFileName("Équations du 1er degré", "docx")).toBe("Equations-du-1er-degre.docx");
  });

  it("falls back when the title has no usable characters", () => {
    expect(exportFileName("???", "docx")).toBe("lesson-note.docx");
  });

  it("reads <!-- pagebreak --> as a page break and not as text", () => {
    expect(parseLessonMarkdown("One\n<!-- pagebreak -->\nTwo").map((b) => b.type)).toEqual([
      "paragraph",
      "pagebreak",
      "paragraph",
    ]);
  });
});
