import { describe, expect, it } from "vitest";
import { buildSlidesPptx } from "../pptx";

describe("buildSlidesPptx", () => {
  it("builds a PowerPoint file from a deck", async () => {
    const file = await buildSlidesPptx({
      title: "Photosynthesis",
      subtitle: "How plants make food",
      slides: [{ title: "Sunlight", bullets: ["Plants need light"], notes: "Ask first." }],
    });
    expect(file.size).toBeGreaterThan(1000);
  });
});
