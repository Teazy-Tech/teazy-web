import { Skeleton } from "@/components/ui/skeleton";

/** Shown while the script is being marked, which can take a minute or two for a long script. */
export function MarkingProgress({ pageCount }: { pageCount: number }) {
  return (
    <div className="bg-card space-y-3 rounded-xl border p-5">
      <p role="status" className="font-medium">
        Marking your script…
      </p>
      <p className="text-muted-foreground text-sm">
        {pageCount === 1 ? "One page" : `${pageCount} pages`} are being marked. This can take a
        minute or two. You can leave this page; your script is saved and will be here when you come
        back.
      </p>
      <Skeleton className="h-24 w-full" aria-hidden />
    </div>
  );
}
