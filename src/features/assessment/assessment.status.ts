import type { Assessment, AssessmentFlag, AssessmentPage } from "@/store/generated/api";

/** How often the script is fetched while pages are being read or the script is being marked. */
export const POLL_MS = 2500;

export const byPosition = (pages: readonly AssessmentPage[]) =>
  [...pages].sort((a, b) => a.position - b.position);

/** True while the service is still working on something, so the page keeps asking. */
export function isWorking(a: Pick<Assessment, "state" | "pages">): boolean {
  return (
    a.state === "marking" ||
    a.state === "ocr_pending" ||
    a.pages.some((p) => p.status === "pending" && !p.readError)
  );
}

/** Pages are checked, and the order confirmed, before marking can start. */
export const isChecking = (state: Assessment["state"]) =>
  ["uploaded", "ocr_pending", "ocr_failed", "ocr_done"].includes(state);

/** Marking needs every page read: none waiting, none unreadable, at least one page. */
export function canConfirm(pages: readonly AssessmentPage[]): boolean {
  return pages.length > 0 && pages.every((p) => p.status === "read");
}

const UNREADABLE: Record<string, string> = {
  EMPTY_FILE: "The file is empty. Retake the photo, or remove this page.",
  UNRECOGNISED_CONTENT:
    "We couldn't tell what this file is. Retake the photo, or remove this page.",
  NO_READABLE_TEXT:
    "We couldn't read any writing on this page. Retake the photo closer and in better light, or remove it.",
};

/** Why a page can't be used, in plain words, or null if it can. */
export function pageProblem(page: AssessmentPage): string | null {
  if (page.status === "unreadable") {
    return UNREADABLE[page.unreadableReason ?? ""] ?? UNREADABLE.NO_READABLE_TEXT;
  }
  if (page.readError) {
    return page.readError.code === "PROVIDER_UNAVAILABLE"
      ? "The AI service was busy, so this page wasn't read. Try it again, or remove it."
      : "Something went wrong reading this page. Try it again, or remove it.";
  }
  return null;
}

export const FLAG_LABEL: Record<AssessmentFlag["kind"], string> = {
  unclear_handwriting: "Unclear handwriting",
  unclear_symbol: "Unclear symbol",
  diagram: "Diagram",
  code_indentation: "Code indentation",
  uncertain_criterion: "Uncertain mark",
  scheme_interpretation: "Marking scheme",
  alternative_method: "Different method",
  carried_forward_error: "Carried-forward error",
  photo_quality: "Photo quality",
  reading_disagreement: "Readings differ",
  page_order: "Page order",
  total_mismatch: "Total",
  allocation_mismatch: "Marks available",
  low_confidence: "Low confidence",
};

/** "Page 2, question 3b", or "Whole script". */
export function flagWhere(flag: Pick<AssessmentFlag, "page" | "question">): string {
  const parts = [
    flag.page ? `Page ${flag.page}` : null,
    flag.question ? `question ${flag.question}` : null,
  ]
    .filter(Boolean)
    .join(", ");
  return parts ? parts.charAt(0).toUpperCase() + parts.slice(1) : "Whole script";
}

/** Moves one item by `by` places (-1 earlier, +1 later), staying inside the list. */
export function moveItem<T>(items: readonly T[], index: number, by: -1 | 1): T[] {
  const target = index + by;
  if (target < 0 || target >= items.length) return [...items];
  const next = [...items];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}
