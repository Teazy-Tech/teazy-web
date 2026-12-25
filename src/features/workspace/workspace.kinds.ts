import {
  BookOpen,
  ClipboardCheck,
  Clapperboard,
  FileStack,
  ListChecks,
  ListOrdered,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { toolById } from "@/components/layout";
import type { WorkspaceKind, WorkspaceType } from "@/store/generated/api";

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
 * scripts, marking schemes and videos can't be opened yet (WEB-16, AI-17).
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
  { kind: "video", label: "Videos", singular: "video", icon: Clapperboard },
];

export interface WorkspaceTypeInfo {
  /** For one item, e.g. "worksheet" in "Delete this worksheet?". */
  singular: string;
  icon: LucideIcon;
  /** Where the saved item opens. Types without a page yet have none. */
  href?: (id: string) => string;
}

/**
 * What each item is, from the `type` the API puts on every item (a resource is
 * a worksheet, slides or a rubric; `resource` is an older kind the API couldn't
 * name). The filter is by kind, but a row shows its type.
 */
export const WORKSPACE_TYPES: Record<WorkspaceType, WorkspaceTypeInfo> = {
  lesson: { singular: "lesson note", icon: BookOpen, href: (id) => `/lessons?id=${id}` },
  quiz: { singular: "quiz", icon: ListChecks, href: (id) => `/quizzes?id=${id}` },
  worksheet: {
    singular: "worksheet",
    icon: toolById("worksheets").icon,
    href: (id) => `/worksheets?id=${id}`,
  },
  slides: {
    singular: "slide deck",
    icon: toolById("slides").icon,
    href: (id) => `/slides?id=${id}`,
  },
  rubric: { singular: "rubric", icon: toolById("rubrics").icon, href: (id) => `/rubrics?id=${id}` },
  // A resource the API couldn't name opens on the worksheet page, which sends it to the right one.
  resource: { singular: "resource", icon: FileStack, href: (id) => `/worksheets?id=${id}` },
  assessment: { singular: "marked script", icon: ClipboardCheck },
  "marking-scheme": { singular: "marking scheme", icon: ListOrdered },
  simplification: { singular: "simplified text", icon: toolById("simplifier").icon },
  video: { singular: "video", icon: Clapperboard },
};

export function typeInfo(type: WorkspaceType): WorkspaceTypeInfo {
  return WORKSPACE_TYPES[type] ?? WORKSPACE_TYPES.resource;
}

export function kindInfo(kind: WorkspaceKind): WorkspaceKindInfo {
  return WORKSPACE_KINDS.find((k) => k.kind === kind) ?? WORKSPACE_KINDS[0];
}

/** A `?kind=` value from the address, or null if it isn't a kind. */
export function parseKind(value: string | null): WorkspaceKind | null {
  return WORKSPACE_KINDS.find((k) => k.kind === value)?.kind ?? null;
}
