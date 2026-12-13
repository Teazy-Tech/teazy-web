import { jsPDF } from "jspdf";
import { parseLessonMarkdown, type LessonExport, type TextRun } from "./lessonDocument";

/**
 * Builds a text-based A4 PDF of a lesson note: selectable, searchable text
 * (not a screenshot), headings, lists, bold, page breaks and page numbers.
 *
 * Loaded only through `import()` from `./index` when the teacher presses PDF.
 */

const PAGE = { width: 210, height: 297, margin: 18, footer: 10 } as const;
const PT_TO_MM = 0.3528;
const LINE_HEIGHT = 1.35;
const LIST_INDENT = 6;

const STYLE = {
  title: { size: 18, before: 0, after: 2 },
  subtitle: { size: 10.5, before: 0, after: 6 },
  1: { size: 15, before: 5, after: 2 },
  2: { size: 13, before: 4, after: 1.5 },
  3: { size: 11.5, before: 3, after: 1 },
  body: { size: 11, before: 0, after: 2 },
} as const;

/**
 * jsPDF's built-in Helvetica covers Windows-1252 only. Common symbols outside
 * it are spelled out so a lesson never shows broken glyphs; Word keeps them.
 */
const PDF_REPLACEMENTS: Record<string, string> = {
  "≤": "<=",
  "≥": ">=",
  "≠": "!=",
  "≈": "~",
  "√": "sqrt",
  π: "pi",
  θ: "theta",
  α: "alpha",
  β: "beta",
  "→": "->",
  "∞": "infinity",
  "₦": "N",
  "₵": "C",
};
const WIN_1252_EXTRAS = "€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ";

export function pdfSafe(text: string): string {
  let out = "";
  // Compose accents first: "e" + a combining accent (how some keyboards and pasted text
  // arrive) is one printable letter in Windows-1252, not two characters to replace.
  for (const char of text.normalize("NFC")) {
    const code = char.codePointAt(0) ?? 0;
    if (code === 9) out += " ";
    else if ((code >= 0x20 && code <= 0x7e) || (code >= 0xa0 && code <= 0xff)) out += char;
    else if (WIN_1252_EXTRAS.includes(char)) out += char;
    else out += PDF_REPLACEMENTS[char] ?? "?";
  }
  return out;
}

interface Word {
  text: string;
  bold: boolean;
  /** Whether a space precedes this word on the same line. */
  space: boolean;
}

function toWords(runs: TextRun[]): Word[] {
  const words: Word[] = [];
  let pendingSpace = false;
  for (const run of runs) {
    for (const piece of pdfSafe(run.text).split(/(\s+)/)) {
      if (!piece) continue;
      if (/^\s+$/.test(piece)) {
        pendingSpace = words.length > 0;
        continue;
      }
      words.push({ text: piece, bold: run.bold, space: pendingSpace });
      pendingSpace = false;
    }
  }
  return words;
}

export function buildLessonPdf(lesson: LessonExport): Blob {
  const pdf = new jsPDF({ unit: "mm", format: "a4", compress: true });
  pdf.setProperties({ title: lesson.title, creator: "Teazy AI" });
  const contentWidth = PAGE.width - PAGE.margin * 2;
  const bottom = PAGE.height - PAGE.margin - PAGE.footer;
  let y = PAGE.margin;

  const lineHeight = (size: number) => size * PT_TO_MM * LINE_HEIGHT;

  function ensureSpace(height: number) {
    if (y + height > bottom) {
      pdf.addPage();
      y = PAGE.margin;
    }
  }

  function widthOf(word: Word, size: number) {
    pdf.setFont("helvetica", word.bold ? "bold" : "normal");
    pdf.setFontSize(size);
    return pdf.getTextWidth(word.text);
  }

  /** Lays out words across lines, splitting a word only if it is wider than a line. */
  function writeRuns(
    runs: TextRun[],
    size: number,
    x: number,
    width: number,
    color: [number, number, number] = [17, 24, 39],
  ) {
    const height = lineHeight(size);
    const spaceWidth = () => {
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(size);
      return pdf.getTextWidth(" ");
    };
    let line: { word: Word; width: number }[] = [];
    let used = 0;

    const flush = () => {
      if (line.length === 0) return;
      ensureSpace(height);
      let cursor = x;
      for (const [i, { word, width: w }] of line.entries()) {
        if (i > 0 && word.space) cursor += spaceWidth();
        pdf.setFont("helvetica", word.bold ? "bold" : "normal");
        pdf.setFontSize(size);
        pdf.setTextColor(...color);
        pdf.text(word.text, cursor, y + size * PT_TO_MM);
        cursor += w;
      }
      y += height;
      line = [];
      used = 0;
    };

    const add = (word: Word, w: number) => {
      const gap = line.length > 0 && word.space ? spaceWidth() : 0;
      line.push({ word, width: w });
      used += gap + w;
    };

    for (const word of toWords(runs)) {
      const w = widthOf(word, size);
      const gap = line.length > 0 && word.space ? spaceWidth() : 0;
      if (line.length > 0 && used + gap + w > width) flush();
      if (w <= width) {
        add(word, w);
        continue;
      }
      // A single token wider than the line (a long URL, say): break it up.
      let rest = word.text;
      let first = true;
      while (rest) {
        let cut = rest.length;
        while (cut > 1 && widthOf({ ...word, text: rest.slice(0, cut) }, size) > width) cut--;
        const piece = { ...word, text: rest.slice(0, cut), space: first && word.space };
        add(piece, widthOf(piece, size));
        rest = rest.slice(cut);
        first = false;
        if (rest) flush();
      }
    }
    flush();
  }

  writeRuns([{ text: lesson.title, bold: true }], STYLE.title.size, PAGE.margin, contentWidth);
  y += STYLE.title.after;
  if (lesson.subtitle) {
    writeRuns(
      [{ text: lesson.subtitle, bold: false }],
      STYLE.subtitle.size,
      PAGE.margin,
      contentWidth,
      [75, 85, 99],
    );
  }
  y += STYLE.subtitle.after;

  for (const block of parseLessonMarkdown(lesson.markdown)) {
    if (block.type === "pagebreak") {
      // No blank page when nothing has been written since the last break.
      if (y > PAGE.margin) {
        pdf.addPage();
        y = PAGE.margin;
      }
      continue;
    }
    if (block.type === "heading") {
      const style = STYLE[block.level];
      y += style.before;
      // Keep a heading with at least one line of what follows it.
      ensureSpace(lineHeight(style.size) + lineHeight(STYLE.body.size));
      writeRuns(block.runs, style.size, PAGE.margin, contentWidth);
      y += style.after;
      continue;
    }
    const size = STYLE.body.size;
    if (block.type === "paragraph") {
      writeRuns(block.runs, size, PAGE.margin, contentWidth);
    } else {
      ensureSpace(lineHeight(size));
      const marker = block.type === "bullet" ? "•" : block.label;
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(size);
      pdf.setTextColor(17, 24, 39);
      pdf.text(marker, PAGE.margin + 1, y + size * PT_TO_MM);
      writeRuns(block.runs, size, PAGE.margin + LIST_INDENT, contentWidth - LIST_INDENT);
    }
    y += STYLE.body.after;
  }

  const pages = pdf.getNumberOfPages();
  for (let page = 1; page <= pages; page++) {
    pdf.setPage(page);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.setTextColor(107, 114, 128);
    pdf.text(`Page ${page} of ${pages}`, PAGE.width / 2, PAGE.height - PAGE.margin / 2, {
      align: "center",
    });
  }

  return pdf.output("blob");
}
