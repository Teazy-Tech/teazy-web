"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiErrorMessage } from "@/store/apiError";
import { useListWorkspaceQuery, type WorkspaceKind } from "@/store/generated/api";
import { WorkspaceEmpty } from "./WorkspaceEmpty";
import { WorkspaceItemRow } from "./WorkspaceItemRow";

const PAGE_SIZE = 20;

export interface WorkspaceFilter {
  kind: WorkspaceKind | null;
  /** The search words; empty when not searching. */
  q: string;
}

/**
 * One page of the list. "Load more" mounts the next page below it, so each
 * page is its own cached request (`meta.nextCursor` is opaque, never built
 * here), and deleting an item refreshes every page on screen. Mount the first
 * page with a `key` of the filter so a new filter starts from the top.
 */
export function WorkspacePageList({
  filter,
  cursor,
  onClear,
}: {
  filter: WorkspaceFilter;
  cursor?: string;
  onClear: () => void;
}) {
  const [more, setMore] = useState(false);
  const { data, isLoading, isError, error, refetch } = useListWorkspaceQuery({
    kind: filter.kind ?? undefined,
    q: filter.q || undefined,
    cursor,
    limit: PAGE_SIZE,
  });

  if (isLoading) {
    return <Skeleton className="h-20 w-full rounded-xl" aria-label="Loading your work" />;
  }
  if (isError || !data) {
    return (
      <div role="alert" className="text-sm">
        <p className="text-destructive">{apiErrorMessage(error)}</p>
        <Button type="button" variant="outline" size="sm" className="mt-2" onClick={refetch}>
          Try again
        </Button>
      </div>
    );
  }

  const items = data.data;
  const next = data.meta.nextCursor;
  if (!cursor && items.length === 0) {
    return <WorkspaceEmpty filtered={filter.kind !== null || filter.q !== ""} onClear={onClear} />;
  }

  return (
    <>
      <ul className="space-y-3" aria-label={cursor ? undefined : "Your saved work"}>
        {items.map((item) => (
          <WorkspaceItemRow key={`${item.kind}-${item.id}`} item={item} />
        ))}
      </ul>
      {next && !more && (
        <Button type="button" variant="outline" className="mt-4" onClick={() => setMore(true)}>
          Load more
        </Button>
      )}
      {next && more && (
        <div className="mt-3">
          <WorkspacePageList filter={filter} cursor={next} onClear={onClear} />
        </div>
      )}
    </>
  );
}
