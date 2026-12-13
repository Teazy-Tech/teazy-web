import {
  AlignmentType,
  Document,
  Footer,
  HeadingLevel,
  LevelFormat,
  Packer,
  PageBreak,
  PageNumber,
  Paragraph,
  TextRun,
} from "docx";
import { parseLessonMarkdown, type LessonExport, type TextRun as Run } from "./lessonDocument";

/**
 * Builds an editable Word (.docx) lesson note: real headings, bulleted and
 * numbered lists, bold, and page numbers. Teachers can restyle it in Word.
 *
 * Loaded only through `import()` from `./index` when the teacher presses Word.
 */

const HEADING = {
  1: HeadingLevel.HEADING_1,
  2: HeadingLevel.HEADING_2,
  3: HeadingLevel.HEADING_3,
} as const;

const runs = (items: Run[]) => items.map((r) => new TextRun({ text: r.text, bold: r.bold }));

export async function buildLessonDocx(lesson: LessonExport): Promise<Blob> {
  const children: Paragraph[] = [
    new Paragraph({ text: lesson.title, heading: HeadingLevel.TITLE }),
  ];
  if (lesson.subtitle) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: lesson.subtitle, color: "4B5563" })],
        spacing: { after: 240 },
      }),
    );
  }

  // Each numbered list restarts at 1, as it does on screen.
  let listInstance = 0;
  let previous: string | undefined;
  for (const block of parseLessonMarkdown(lesson.markdown)) {
    if (block.type === "numbered" && previous !== "numbered") listInstance++;
    previous = block.type;

    switch (block.type) {
      case "heading":
        // Word's heading styles carry the weight; explicit bold would override them.
        children.push(
          new Paragraph({
            text: block.runs.map((r) => r.text).join(""),
            heading: HEADING[block.level],
          }),
        );
        break;
      case "bullet":
        children.push(new Paragraph({ children: runs(block.runs), bullet: { level: 0 } }));
        break;
      case "numbered":
        children.push(
          new Paragraph({
            children: runs(block.runs),
            numbering: { reference: "lesson-numbered", level: 0, instance: listInstance },
          }),
        );
        break;
      case "paragraph":
        children.push(new Paragraph({ children: runs(block.runs), spacing: { after: 120 } }));
        break;
      case "pagebreak":
        children.push(new Paragraph({ children: [new PageBreak()] }));
        break;
    }
  }

  const document = new Document({
    title: lesson.title,
    creator: "Teazy AI",
    styles: { default: { document: { run: { font: "Calibri", size: 22 } } } },
    numbering: {
      config: [
        {
          reference: "lesson-numbered",
          levels: [
            {
              level: 0,
              format: LevelFormat.DECIMAL,
              text: "%1.",
              alignment: AlignmentType.START,
              style: { paragraph: { indent: { left: 720, hanging: 360 } } },
            },
          ],
        },
      ],
    },
    sections: [
      {
        children,
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    children: ["Page ", PageNumber.CURRENT, " of ", PageNumber.TOTAL_PAGES],
                    size: 18,
                  }),
                ],
              }),
            ],
          }),
        },
      },
    ],
  });

  return Packer.toBlob(document);
}
