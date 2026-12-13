import { describe, expect, it } from "vitest";
import { parseLessonMarkdown } from "@/lib/export/lessonDocument";
import { QUIZ } from "@/test/fixtures/quiz";
import { quizToMarkdown } from "../quizzes.markdown";

describe("quizToMarkdown", () => {
  it("lists the questions with lettered options and numbers short answers after them", () => {
    const markdown = quizToMarkdown(QUIZ, { withKey: false });
    expect(markdown).toContain("## Section A: Multiple choice");
    expect(markdown).toContain("1. What do plants need to make food?");
    expect(markdown).toContain("- B. Sand");
    expect(markdown).toContain("## Section B: Short answer");
    expect(markdown).toContain("3. Name the green substance in leaves.");
  });

  it("leaves the answers out unless the key is asked for", () => {
    const markdown = quizToMarkdown(QUIZ, { withKey: false });
    expect(markdown).not.toContain("Answer key");
    expect(markdown).not.toContain("Chlorophyll");
    expect(markdown).not.toContain("pagebreak");
  });

  it("puts the answer key on its own page, with marks", () => {
    const markdown = quizToMarkdown(QUIZ, { withKey: true });
    const types = parseLessonMarkdown(markdown).map((block) => block.type);
    expect(types).toContain("pagebreak");
    expect(markdown.indexOf("pagebreak")).toBeGreaterThan(markdown.indexOf("3. Name the green"));
    expect(markdown).toContain("**Total marks: 4**");
    expect(markdown).toContain("1. A (1 mark)");
    expect(markdown).toContain("2. B (1 mark)");
    expect(markdown).toContain("3. Chlorophyll (2 marks)");
  });
});
