"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { WorkspaceKind } from "@/store/generated/api";
import { WORKSPACE_KINDS } from "../workspace.kinds";

/**
 * Filter by kind, and search titles and details (the API searches the title,
 * subject, class and curriculum). The kind buttons are a labelled group of
 * toggles; they scroll sideways on a narrow phone instead of wrapping.
 */
export function WorkspaceFilters({
  kind,
  onKind,
  search,
  onSearch,
}: {
  kind: WorkspaceKind | null;
  onKind: (kind: WorkspaceKind | null) => void;
  search: string;
  onSearch: (search: string) => void;
}) {
  const chip = (active: boolean) =>
    cn(
      "shrink-0 rounded-full border px-3 py-1.5 text-sm",
      active ? "bg-primary text-primary-foreground border-primary" : "hover:border-primary/50",
    );
  return (
    <div className="space-y-3">
      <div className="relative">
        <Search
          className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
          aria-hidden
        />
        <Input
          type="search"
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          aria-label="Search your work"
          placeholder="Search by title, subject or class"
          maxLength={200}
          className="pl-9"
        />
      </div>
      <div
        role="group"
        aria-label="Show"
        className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
      >
        <button
          type="button"
          aria-pressed={kind === null}
          onClick={() => onKind(null)}
          className={chip(kind === null)}
        >
          All
        </button>
        {WORKSPACE_KINDS.map((k) => (
          <button
            key={k.kind}
            type="button"
            aria-pressed={kind === k.kind}
            onClick={() => onKind(k.kind)}
            className={chip(kind === k.kind)}
          >
            {k.label}
          </button>
        ))}
      </div>
    </div>
  );
}
