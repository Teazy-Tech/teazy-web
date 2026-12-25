"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { apiErrorMessage } from "@/store/apiError";
import {
  useAddAssessmentPageMutation,
  useConfirmAssessmentMutation,
  useMarkAssessmentMutation,
  useRemoveAssessmentPageMutation,
  useReplaceAssessmentPageMutation,
  type Assessment,
} from "@/store/generated/api";
import { pageUpload } from "../assessment.request";
import { byPosition, canConfirm, moveItem } from "../assessment.status";
import { FlagList } from "./FlagList";
import { PageCard } from "./PageCard";

/**
 * The step before marking: every page beside what was read from it, with the
 * order checked. Nothing is marked until the teacher confirms the text and the
 * order. `pageOrder` is the AI's check of the printed page numbers.
 */
export function CheckPages({ assessment }: { assessment: Assessment }) {
  const pages = byPosition(assessment.pages);
  const [order, setOrder] = useState(() => pages.map((p) => p.id));
  const [edited, setEdited] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [addPage, adding] = useAddAssessmentPageMutation();
  const [replacePage, replacing] = useReplaceAssessmentPageMutation();
  const [removePage, removing] = useRemoveAssessmentPageMutation();
  const [confirm, confirming] = useConfirmAssessmentMutation();
  const [mark, marking] = useMarkAssessmentMutation();
  const busy =
    adding.isLoading ||
    replacing.isLoading ||
    removing.isLoading ||
    confirming.isLoading ||
    marking.isLoading;

  // New or removed pages (the service changed the list) join or leave the teacher's order.
  const known = new Set(order);
  const ids = pages.map((p) => p.id);
  const current = [
    ...order.filter((id) => ids.includes(id)),
    ...ids.filter((id) => !known.has(id)),
  ];
  const ordered = current.map((id) => pages.find((p) => p.id === id)!);
  const suggested = assessment.pageOrder?.suggestedOrder ?? null;
  const outOfOrder = assessment.pageOrder?.inOrder === false;
  const text = (id: string) => edited[id] ?? pages.find((p) => p.id === id)?.text ?? "";

  async function run<T>(action: () => Promise<T>) {
    setError(null);
    try {
      await action();
    } catch (e) {
      setError(apiErrorMessage(e));
    }
  }

  async function confirmAndMark() {
    await run(async () => {
      const corrections = Object.entries(edited)
        .filter(([id, value]) => value !== (pages.find((p) => p.id === id)?.text ?? ""))
        .map(([pageId, value]) => ({ pageId, text: value }));
      await confirm({
        id: assessment.id,
        confirmAssessmentBody: { pageOrder: current, corrections },
      }).unwrap();
      await mark({ id: assessment.id }).unwrap();
    });
  }

  return (
    <div className="space-y-6">
      {outOfOrder && (
        <div
          role="alert"
          className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-700 dark:bg-amber-950/30 dark:text-amber-100"
        >
          <p className="font-medium">The pages may be out of order.</p>
          <p>
            We went by the page and question numbers on the script. Check the order below before
            marking.
          </p>
          {suggested && (
            <Button type="button" size="sm" className="mt-2" onClick={() => setOrder(suggested)}>
              Use the suggested order
            </Button>
          )}
        </div>
      )}
      <FlagList flags={assessment.flags} />
      <ol aria-label="Script pages" className="space-y-4">
        {ordered.map((page, index) => (
          <PageCard
            key={page.id}
            assessmentId={assessment.id}
            page={page}
            position={index + 1}
            text={text(page.id)}
            onText={(value) => setEdited((e) => ({ ...e, [page.id]: value }))}
            onMove={(by) => setOrder(moveItem(current, index, by))}
            canMove={{ earlier: index > 0, later: index < ordered.length - 1 }}
            onReplace={(file) =>
              run(async () => {
                await replacePage({
                  id: assessment.id,
                  pageId: page.id,
                  assessmentPageUploadBody: pageUpload(file),
                }).unwrap();
                toast.success(`Page ${index + 1} sent again.`);
              })
            }
            onRemove={() => run(() => removePage({ id: assessment.id, pageId: page.id }).unwrap())}
            busy={busy}
          />
        ))}
      </ol>
      <div className="space-y-3">
        <label className="inline-block">
          <span className="sr-only">Add another page</span>
          <input
            type="file"
            accept="image/*,application/pdf"
            multiple
            disabled={busy}
            className="text-sm"
            onChange={(e) => {
              const files = Array.from(e.target.files ?? []);
              e.target.value = "";
              void run(async () => {
                for (const file of files) {
                  await addPage({
                    id: assessment.id,
                    assessmentPageUploadBody: pageUpload(file),
                  }).unwrap();
                }
              });
            }}
          />
        </label>
        {assessment.markingError && !error && (
          <p role="alert" className="text-destructive text-sm">
            Marking didn&apos;t finish, and nothing was used from your allowance.{" "}
            {assessment.markingError.code === "PROVIDER_UNAVAILABLE"
              ? "The AI service is busy; try again in a minute."
              : "Please try again."}
          </p>
        )}
        {error && (
          <p role="alert" className="text-destructive text-sm">
            {error}
          </p>
        )}
        <Button
          type="button"
          disabled={busy || !canConfirm(pages)}
          onClick={() => void confirmAndMark()}
        >
          {marking.isLoading || confirming.isLoading
            ? "Starting…"
            : "Confirm text and order, then mark"}
        </Button>
        {!canConfirm(pages) && (
          <p className="text-muted-foreground text-sm">
            Every page needs to be read before marking. Retake or remove any page that couldn&apos;t
            be read.
          </p>
        )}
      </div>
    </div>
  );
}
