import type { Resource, Rubric, SlideDeck, Worksheet } from "@/store/generated/api";

type Question = Worksheet["sections"][number]["questions"][number];

const marks = (n: number) => `${n} ${n === 1 ? "mark" : "marks"}`;
const LETTERS = "ABCDEFGH";

function questionLines(q: Question, n: number): string[] {
  const lines = [`${n}. ${q.prompt}${q.marks ? ` (${marks(q.marks)})` : ""}`];
  q.options.forEach((o, i) => lines.push(`- ${LETTERS[i] ?? i + 1}. ${o}`));
  q.items.forEach((item) => lines.push(`- ${item}`));
  if (q.left.length) {
    q.left.forEach((l, i) => lines.push(`- ${l}  —  ${q.right[i] ?? ""}`.trimEnd()));
  }
  if (q.tableHeaders.length) lines.push(`- ${q.tableHeaders.join(" | ")}`);
  q.tableRows.forEach((row) => lines.push(`- ${row.join(" | ")}`));
  lines.push("");
  return lines;
}

/** A worksheet as Markdown; `withKey` adds the answers on their own page. */
export function worksheetToMarkdown(w: Worksheet, { withKey }: { withKey: boolean }): string {
  const lines: string[] = [];
  if (w.instructions) lines.push(w.instructions, "");
  lines.push(`**Total marks: ${w.totalMarks}**`, "");
  let n = 0;
  for (const section of w.sections) {
    lines.push(`## ${section.heading}`, "");
    if (section.instructions) lines.push(section.instructions, "");
    for (const q of section.questions) lines.push(...questionLines(q, ++n));
  }
  if (withKey) {
    lines.push("<!-- pagebreak -->", "", "## Answer key", "");
    n = 0;
    for (const q of w.sections.flatMap((s) => s.questions)) {
      n += 1;
      if (q.answer) lines.push(`${n}. ${q.answer}`);
    }
  }
  return lines.join("\n").trim();
}

/** Slides as Markdown: one section per slide; `withNotes` adds the speaker notes. */
export function slidesToMarkdown(deck: SlideDeck, { withNotes }: { withNotes: boolean }): string {
  const lines: string[] = [];
  if (deck.subtitle) lines.push(deck.subtitle, "");
  deck.slides.forEach((slide, i) => {
    lines.push(`## Slide ${i + 1}: ${slide.title}`, "");
    slide.bullets.filter((b) => b.trim()).forEach((b) => lines.push(`- ${b}`));
    if (withNotes && slide.notes) lines.push("", `**Speaker notes:** ${slide.notes}`);
    lines.push("");
  });
  return lines.join("\n").trim();
}

/** A rubric as Markdown: each criterion with its weight and one line per level. */
export function rubricToMarkdown(rubric: Rubric): string {
  const lines: string[] = [];
  for (const criterion of rubric.criteria) {
    lines.push(`## ${criterion.name} (${criterion.weight}%)`, "");
    criterion.descriptors.forEach((text, i) =>
      lines.push(`- **${rubric.levels[i] ?? `Level ${i + 1}`}:** ${text}`),
    );
    lines.push("");
  }
  return lines.join("\n").trim();
}

/** Markdown for any saved resource; "extra" is the answers (worksheet) or notes (slides). */
export function resourceToMarkdown(resource: Resource, { extra }: { extra: boolean }): string {
  const content = resource.content;
  if (!content) return "";
  if (resource.kind === "worksheet")
    return worksheetToMarkdown(content as Worksheet, { withKey: extra });
  if (resource.kind === "slides")
    return slidesToMarkdown(content as SlideDeck, { withNotes: extra });
  return rubricToMarkdown(content as Rubric);
}
