import type { Resource, SlideDeck, Worksheet } from "@/store/generated/api";

/** The most pictures `POST /resources/images` makes in one call. */
export const PICTURES_PER_CALL = 14;

/**
 * One picture description per slide, or per worksheet question in order ("" =
 * none wanted). Rubrics have none. The API does not save pictures, so they are
 * made on request and kept on the page only.
 */
export function pictureSlots(kind: string, content: Resource["content"]): string[] {
  if (kind === "slides") return (content as SlideDeck).slides.map((s) => s.imagePrompt.trim());
  if (kind === "worksheet") {
    return (content as Worksheet).sections.flatMap((s) =>
      s.questions.map((q) => q.imagePrompt.trim()),
    );
  }
  return [];
}

/** Splits slot numbers into API-sized groups. */
export function chunk<T>(items: T[], size = PICTURES_PER_CALL): T[][] {
  const groups: T[][] = [];
  for (let i = 0; i < items.length; i += size) groups.push(items.slice(i, i + size));
  return groups;
}
