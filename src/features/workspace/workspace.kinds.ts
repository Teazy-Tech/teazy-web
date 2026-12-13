import { BookOpen, ClipboardCheck, FileStack, ListChecks, ListOrdered } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { WorkspaceKind } from "@/store/generated/api";

export interface WorkspaceKindInfo {
  kind: WorkspaceKind;
  /** Plural, for the filter. */
  label: string;
  /** For one item, e.g. in "Delete this quiz?". */
  singular: string;
  icon: LucideIcon;
  /** Where the saved item opens. Kinds without a page yet have none. */
  href?: (id: string) => string;
}

/**
 * The kinds `GET /workspace` returns (API-10), in the order of the filter.
 * Lesson notes, quizzes and resources open from their pages (`?id=`). Marked
 * scripts and marking schemes can't be opened yet (WEB-16).
 */
export const WORKSPACE_KINDS: readonly WorkspaceKindInfo[] = [
  {
    kind: "lesson",
    label: "Lesson notes",
    singular: "lesson note",
    icon: BookOpen,
    href: (id) => `/lessons?id=${id}`,
  },
  {
    kind: "quiz",
    label: "Quizzes",
    singular: "quiz",
    icon: ListChecks,
    href: (id) => `/quizzes?id=${id}`,
  },
  {
    kind: "resource",
    label: "Resources",
    singular: "resource",
    icon: FileStack,
    // The list doesn't say whether it is a worksheet, slides or a rubric, so it
    // opens on the worksheet page, which sends it to the right one.
    href: (id) => `/worksheets?id=${id}`,
  },
  { kind: "assessment", label: "Marked scripts", singular: "marked script", icon: ClipboardCheck },
  {
    kind: "marking-scheme",
    label: "Marking schemes",
    singular: "marking scheme",
    icon: ListOrdered,
  },
];

export function kindInfo(kind: WorkspaceKind): WorkspaceKindInfo {
  return WORKSPACE_KINDS.find((k) => k.kind === kind) ?? WORKSPACE_KINDS[0];
}

/** A `?kind=` value from the address, or null if it isn't a kind. */
export function parseKind(value: string | null): WorkspaceKind | null {
  return WORKSPACE_KINDS.find((k) => k.kind === value)?.kind ?? null;
}
