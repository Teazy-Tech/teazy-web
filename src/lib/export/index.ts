/**
 * Lesson downloads (WEB-10). The export libraries (`jspdf`, `docx`,
 * `file-saver`) load only here, through `import()`, when the teacher presses
 * PDF or Word, so they never reach first-load JS (README §2, Performance).
 *
 * Pass these straight to `OutputToolbar` (`onDownloadPdf` / `onDownloadWord`):
 * it shows "Preparing…" while they run and a plain message if they throw.
 */
import { exportFileName, type LessonExport } from "./lessonDocument";
import type { SlideExport } from "./slideDeck";

export { toPlainText } from "./lessonDocument";
export type { LessonExport } from "./lessonDocument";
export type { SlideExport } from "./slideDeck";

export async function downloadLessonPdf(lesson: LessonExport): Promise<void> {
  const [{ buildLessonPdf }, { saveAs }] = await Promise.all([
    import("./pdf"),
    import("file-saver"),
  ]);
  saveAs(buildLessonPdf(lesson), exportFileName(lesson.title, "pdf"));
}

export async function downloadLessonWord(lesson: LessonExport): Promise<void> {
  const [{ buildLessonDocx }, { saveAs }] = await Promise.all([
    import("./word"),
    import("file-saver"),
  ]);
  saveAs(await buildLessonDocx(lesson), exportFileName(lesson.title, "docx"));
}

export async function downloadSlidesPptx(deck: SlideExport): Promise<void> {
  const [{ buildSlidesPptx }, { saveAs }] = await Promise.all([
    import("./pptx"),
    import("file-saver"),
  ]);
  saveAs(await buildSlidesPptx(deck), exportFileName(deck.title, "pptx"));
}
