"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import type { WorkspaceKind } from "@/store/generated/api";
import { parseKind } from "../workspace.kinds";
import { WorkspaceFilters } from "./WorkspaceFilters";
import { WorkspacePageList } from "./WorkspacePageList";

const SEARCH_DELAY_MS = 300;

/**
 * My Workspace (WEB-12): everything the teacher saved, newest first, in one
 * list from `GET /workspace`. The kind filter lives in the address
 * (`/workspace?kind=quiz`) so it survives a reload and can be linked to; the
 * search waits a moment after typing before asking the API.
 */
function WorkspaceHomeInner() {
  const router = useRouter();
  const kind = parseKind(useSearchParams().get("kind"));
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setQuery(search.trim()), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [search]);

  const setKind = (next: WorkspaceKind | null) =>
    router.replace(next ? `/workspace?kind=${next}` : "/workspace", { scroll: false });
  const clear = () => {
    setSearch("");
    setQuery("");
    setKind(null);
  };

  return (
    <div className="space-y-6">
      <WorkspaceFilters kind={kind} onKind={setKind} search={search} onSearch={setSearch} />
      <WorkspacePageList key={`${kind}|${query}`} filter={{ kind, q: query }} onClear={clear} />
    </div>
  );
}

export function WorkspaceHome() {
  return (
    <Suspense fallback={<Skeleton className="h-40 w-full rounded-xl" />}>
      <WorkspaceHomeInner />
    </Suspense>
  );
}
