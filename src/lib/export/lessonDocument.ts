/**
 * The lesson note as export blocks, shared by the PDF and Word builders.
 *
 * Lesson notes arrive as Markdown (the legacy format): `#`–`###` headings,
 * `-`/`*` and numbered lists, `**bold**`, and `$…$` / `$$…$$` maths. This file
 * has no dependencies, so it costs nothing until an export runs.
 */

export interface LessonExport {
  /** The lesson topic; also the file name. */
  title: string;
  /** One line under the title, e.g. "Basic Science · JSS 1 · NERDC". */
  subtitle?: string;
  /** The lesson note, as the teacher last saved it. */
  markdown: string;
}

export interface TextRun {
  text: string;
  bold: boolean;
}

export type Block =
  | { type: "heading"; level: 1 | 2 | 3; runs: TextRun[] }
  | { type: "paragraph"; runs: TextRun[] }
  | { type: "bullet"; runs: TextRun[] }
  | { type: "numbered"; label: string; runs: TextRun[] }
  /** Starts the next block on a new page in the PDF and Word file: `<!-- pagebreak -->`. */
  | { type: "pagebreak" };

const LATEX_SYMBOLS: Record<string, string> = {
  times: "×",
  div: "÷",
  cdot: "·",
  pm: "±",
  le: "≤",
  leq: "≤",
  ge: "≥",
  geq: "≥",
  neq: "≠",
  ne: "≠",
  approx: "≈",
  pi: "π",
  theta: "θ",
  alpha: "α",
  beta: "β",
  degree: "°",
  circ: "°",
  rightarrow: "→",
  to: "→",
  infty: "∞",
};

const SUPERSCRIPTS: Record<string, string> = { "2": "²", "3": "³" };

/** Turns the simple LaTeX that lesson notes use into readable text. */
export function latexToText(latex: string): string {
  let text = latex;
  let previous: string;
  do {
    previous = text;
    text = text
      .replace(
        /\\frac\{([^{}]*)\}\{([^{}]*)\}/g,
        (_, a: string, b: string) => `${wrap(a)}/${wrap(b)}`,
      )
      .replace(/\\sqrt\{([^{}]*)\}/g, "√($1)");
  } while (text !== previous);
  return text
    .replace(/\^\{?\\circ\}?/g, "°")
    .replace(/\^\{?([23])\}?(?![0-9])/g, (_, d: string) => SUPERSCRIPTS[d])
    .replace(/\^\{([^{}]*)\}/g, "^($1)")
    .replace(/_\{?(\d+)\}?/g, "$1") // chemistry: CO_{2} → CO2
    .replace(/_\{([^{}]*)\}/g, "_$1")
    .replace(/\\([a-zA-Z]+)/g, (match, name: string) => LATEX_SYMBOLS[name] ?? match.slice(1))
    .replace(/\\[,;: ]/g, " ")
    .replace(/[{}]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function wrap(part: string) {
  return /^[\w.]+$/.test(part.trim()) ? part.trim() : `(${part.trim()})`;
}

/** Splits a line into bold and normal runs, with maths turned into text. */
export function parseInline(line: string): TextRun[] {
  const withMaths = line
    .replace(/\$\$([^$]+)\$\$/g, (_, m: string) => latexToText(m))
    .replace(/\$([^$\n]+)\$/g, (_, m: string) => latexToText(m));
  const runs: TextRun[] = [];
  withMaths.split(/\*\*(.+?)\*\*/g).forEach((part, i) => {
    const text = part.replace(/(^|[^*])\*(?!\s)([^*]+?)\*/g, "$1$2").replace(/`([^`]+)`/g, "$1");
    if (text) runs.push({ text, bold: i % 2 === 1 });
  });
  return runs;
}

/** Parses lesson Markdown into export blocks; blank lines only separate blocks. */
export function parseLessonMarkdown(markdown: string): Block[] {
  const blocks: Block[] = [];
  for (const raw of markdown.replace(/\r\n?/g, "\n").split("\n")) {
    const line = raw.trim();
    if (!line || /^(-{3,}|\*{3,}|_{3,})$/.test(line)) continue;

    if (/^<!--\s*pagebreak\s*-->$/i.test(line)) {
      blocks.push({ type: "pagebreak" });
      continue;
    }

    const heading = /^(#{1,6})\s+(.*)$/.exec(line);
    if (heading) {
      const level = Math.min(heading[1].length, 3) as 1 | 2 | 3;
      blocks.push({ type: "heading", level, runs: unbold(parseInline(heading[2])) });
      continue;
    }
    const bullet = /^[-*•]\s+(.*)$/.exec(line);
    if (bullet) {
      blocks.push({ type: "bullet", runs: parseInline(bullet[1]) });
      continue;
    }
    const numbered = /^(\d+)[.)]\s+(.*)$/.exec(line);
    if (numbered) {
      // Numbered from 1 within each list, whatever the text says ("1. 1. 1." is common
      // from AI models), so the screen, PDF and Word (which restarts each list) agree.
      let position = 1;
      for (let i = blocks.length - 1; blocks[i]?.type === "numbered"; i -= 1) position += 1;
      blocks.push({ type: "numbered", label: `${position}.`, runs: parseInline(numbered[2]) });
      continue;
    }
    blocks.push({ type: "paragraph", runs: parseInline(line) });
  }
  return blocks;
}

/**
 * The text a teacher gets from Copy: the same headings, bullets and numbers as the
 * screen, without Markdown symbols (`**`, `#`) that look like clutter once pasted.
 */
export function toPlainText(markdown: string): string {
  const text = (runs: TextRun[]) => runs.map((r) => r.text).join("");
  return parseLessonMarkdown(markdown)
    .map((block) => {
      switch (block.type) {
        case "heading":
          return `\n${text(block.runs)}`;
        case "bullet":
          return `• ${text(block.runs)}`;
        case "numbered":
          return `${block.label} ${text(block.runs)}`;
        case "pagebreak":
          return "";
        case "paragraph":
          return text(block.runs);
      }
    })
    .filter((line, i, all) => line !== "" || (i > 0 && all[i - 1] !== ""))
    .join("\n")
    .trim();
}

/** Headings are bold already; `## **Objectives**` shouldn't make that a special case. */
function unbold(runs: TextRun[]): TextRun[] {
  return [{ text: runs.map((r) => r.text).join(""), bold: true }];
}

/** A safe, readable file name: "Photosynthesis (JSS 1)" → "Photosynthesis-JSS-1.pdf". */
export function exportFileName(title: string, extension: "pdf" | "docx" | "pptx"): string {
  const base = title
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^\w\s-]/g, " ")
    .trim()
    .replace(/[\s_-]+/g, "-")
    .slice(0, 80)
    .replace(/-+$/, "");
  return `${base || "lesson-note"}.${extension}`;
}
