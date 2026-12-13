import { describe, expect, it } from "vitest";
import { RUBRIC, SLIDES, WORKSHEET } from "@/test/fixtures/resources";
import { resourceToMarkdown } from "../resources.markdown";

describe("resourceToMarkdown", () => {
  it("numbers worksheet questions across sections, with the answers only when asked", () => {
    const sheet = resourceToMarkdown(WORKSHEET, { extra: false });
    expect(sheet).toContain("## Section A");
    expect(sheet).toContain("1. What is 1/2 + 1/2? (1 mark)");
    expect(sheet).toContain("- A. 1");
    expect(sheet).toContain("2. Add 1/4 and 1/4. (2 marks)");
    expect(sheet).not.toContain("Answer key");

    const key = resourceToMarkdown(WORKSHEET, { extra: true });
    expect(key).toContain("<!-- pagebreak -->\n\n## Answer key\n\n1. A\n2. 1/2");
  });

  it("gives each slide a section, with speaker notes only when asked", () => {
    expect(resourceToMarkdown(SLIDES, { extra: false })).toBe(
      "How plants make food\n\n## Slide 1: Sunlight\n\n- Plants need light\n- Light is energy",
    );
    expect(resourceToMarkdown(SLIDES, { extra: true })).toContain(
      "**Speaker notes:** Ask what plants need.",
    );
  });

  it("lists each rubric criterion with its weight and a line per level", () => {
    expect(resourceToMarkdown(RUBRIC, { extra: false })).toBe(
      "## Argument (60%)\n\n- **Beginning:** Unclear\n- **Proficient:** Clear and supported",
    );
  });

  it("is empty when the resource has no content", () => {
    expect(resourceToMarkdown({ ...RUBRIC, content: null }, { extra: false })).toBe("");
  });
});
