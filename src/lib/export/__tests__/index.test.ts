import { beforeEach, describe, expect, it, vi } from "vitest";
import { downloadLessonPdf, downloadLessonWord } from "..";

const saveAs = vi.hoisted(() => vi.fn());
vi.mock("file-saver", () => ({ saveAs }));

const lesson = { title: "Photosynthesis (JSS 1)", markdown: "## Objectives\n- Define it" };

beforeEach(() => saveAs.mockReset());

describe("lesson downloads", () => {
  it("saves a PDF named after the lesson", async () => {
    await downloadLessonPdf(lesson);
    expect(saveAs).toHaveBeenCalledWith(expect.any(Blob), "Photosynthesis-JSS-1.pdf");
    expect(saveAs.mock.calls[0][0].type).toBe("application/pdf");
  });

  it("saves a Word file named after the lesson", async () => {
    await downloadLessonWord(lesson);
    expect(saveAs).toHaveBeenCalledWith(expect.any(Blob), "Photosynthesis-JSS-1.docx");
  });
});
