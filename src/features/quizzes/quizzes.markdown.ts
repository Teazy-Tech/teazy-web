import type { Quiz } from "@/store/generated/api";

const marks = (n: number) => `${n} ${n === 1 ? "mark" : "marks"}`;

/**
 * The quiz as Markdown, for the PDF, the Word file and Copy (the export code
 * reads Markdown). The answer key, when asked for, starts on its own page, so
 * the questions can be handed out without it. Short answers are numbered after
 * the multiple-choice ones, as in the marking guide.
 */
export function quizToMarkdown(quiz: Quiz, { withKey }: { withKey: boolean }): string {
  const { multipleChoice, shortAnswer } = quiz.quiz;
  const lines: string[] = [];

  if (multipleChoice.length) {
    lines.push("## Section A: Multiple choice", "");
    multipleChoice.forEach((q, i) => {
      lines.push(`${i + 1}. ${q.question}`);
      for (const letter of ["A", "B", "C", "D"] as const) {
        lines.push(`- ${letter}. ${q.options[letter]}`);
      }
      lines.push("");
    });
  }
  if (shortAnswer.length) {
    lines.push("## Section B: Short answer", "");
    shortAnswer.forEach((q, i) =>
      lines.push(`${multipleChoice.length + i + 1}. ${q.question}`, ""),
    );
  }

  if (withKey) {
    const guide = quiz.markingGuide;
    lines.push(
      "<!-- pagebreak -->",
      "",
      "## Answer key",
      "",
      `**Total marks: ${guide.totalMarks}**`,
      "",
    );
    if (guide.multipleChoice.length) {
      lines.push("### Multiple choice", "");
      for (const item of guide.multipleChoice) {
        lines.push(`${item.number}. ${item.answer} (${marks(item.marks)})`);
      }
      lines.push("");
    }
    if (guide.shortAnswer.length) {
      lines.push("### Short answer", "");
      for (const item of guide.shortAnswer) {
        lines.push(`${item.number}. ${item.modelAnswer} (${marks(item.marks)})`);
      }
    }
  }
  return lines.join("\n").trim();
}
