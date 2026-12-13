import type { Resource, Rubric, SlideDeck, Worksheet } from "@/store/generated/api";

export type Content = NonNullable<Resource["content"]>;

/** Worksheet marks add up: `totalMarks` follows the questions' marks. */
export function withTotalMarks(worksheet: Worksheet): Worksheet {
  const totalMarks = worksheet.sections.reduce(
    (sum, s) => sum + s.questions.reduce((n, q) => n + (Number.isFinite(q.marks) ? q.marks : 0), 0),
    0,
  );
  return { ...worksheet, totalMarks };
}

/**
 * What is sent to the API: blank bullet lines, left while the teacher types,
 * are dropped, and a worksheet's total is recomputed.
 */
export function cleaned(kind: string, content: Content): Content {
  if (kind === "slides") {
    const deck = content as SlideDeck;
    return {
      ...deck,
      slides: deck.slides.map((s) => ({ ...s, bullets: s.bullets.filter((b) => b.trim()) })),
    };
  }
  if (kind === "worksheet") return withTotalMarks(content as Worksheet);
  return content as Rubric;
}

/** Removes the item at `index` from a list. */
export const without = <T>(items: T[], index: number): T[] => items.filter((_, i) => i !== index);

/** Replaces the item at `index` in a list. */
export const replaceAt = <T>(items: T[], index: number, item: T): T[] =>
  items.map((existing, i) => (i === index ? item : existing));
