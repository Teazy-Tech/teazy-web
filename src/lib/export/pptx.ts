import PptxGenJS from "pptxgenjs";
import type { SlideExport } from "./slideDeck";

/** Builds a PowerPoint file: a title slide, then one slide per slide with its bullets and speaker notes. */
export async function buildSlidesPptx(deck: SlideExport): Promise<Blob> {
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE";
  pptx.title = deck.title;

  const title = pptx.addSlide();
  title.addText(deck.title, { x: 0.8, y: 2.2, w: 11.7, h: 1.2, fontSize: 36, bold: true });
  if (deck.subtitle) {
    title.addText(deck.subtitle, {
      x: 0.8,
      y: 3.5,
      w: 11.7,
      h: 0.8,
      fontSize: 18,
      color: "555555",
    });
  }

  for (const slide of deck.slides) {
    const page = pptx.addSlide();
    page.addText(slide.title, { x: 0.6, y: 0.4, w: 12.1, h: 1, fontSize: 28, bold: true });
    page.addText(
      slide.bullets.map((text) => ({ text, options: { bullet: true, breakLine: true } })),
      { x: 0.8, y: 1.6, w: slide.image ? 6.2 : 11.7, h: 5, fontSize: 20, valign: "top" },
    );
    if (slide.image) page.addImage({ data: slide.image, x: 7.3, y: 1.8, w: 5.4, h: 3.6 });
    if (slide.notes) page.addNotes(slide.notes);
  }
  return (await pptx.write({ outputType: "blob" })) as Blob;
}
