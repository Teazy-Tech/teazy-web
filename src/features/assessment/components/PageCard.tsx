"use client";

import { ArrowDown, ArrowUp, FileText, Trash2 } from "lucide-react";
import Image from "next/image";
import { useId } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import type { AssessmentPage } from "@/store/generated/api";
import { usePageImageQuery } from "../assessment.api";
import { pageProblem } from "../assessment.status";

/** The photo of one script page. It is fetched with the sign-in token, so it may take a moment. */
function PagePhoto({ assessmentId, page }: { assessmentId: string; page: AssessmentPage }) {
  const { data, isLoading, isError } = usePageImageQuery({ id: assessmentId, pageId: page.id });
  if (isLoading) return <Skeleton className="aspect-[3/4] w-full" aria-label="Loading the photo" />;
  if (isError || !data) {
    return (
      <p className="text-muted-foreground bg-muted grid aspect-[3/4] place-items-center rounded-md p-3 text-center text-xs">
        The photo couldn&apos;t be loaded.
      </p>
    );
  }
  return (
    <a href={data.url} target="_blank" rel="noreferrer" className="block">
      {data.isPdf ? (
        <span className="bg-muted text-muted-foreground grid aspect-[3/4] place-items-center rounded-md text-xs">
          <FileText aria-hidden className="size-8" />
          Open PDF page
        </span>
      ) : (
        <span className="bg-muted relative block aspect-[3/4] overflow-hidden rounded-md border">
          <Image
            src={data.url}
            alt={`Page ${page.position} as uploaded`}
            fill
            unoptimized
            className="object-contain"
          />
        </span>
      )}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

/**
 * One page, as the teacher checks it: the photo beside what the AI read, which
 * can be corrected. A page that couldn't be read says why and offers a retake
 * or removal, so one bad photo never costs the whole script.
 */
export function PageCard({
  assessmentId,
  page,
  position,
  text,
  onText,
  onMove,
  canMove,
  onReplace,
  onRemove,
  busy,
}: {
  assessmentId: string;
  page: AssessmentPage;
  /** Where the page now sits in the teacher's order, from 1. */
  position: number;
  text: string;
  onText: (text: string) => void;
  onMove: (by: -1 | 1) => void;
  canMove: { earlier: boolean; later: boolean };
  onReplace: (file: File) => void;
  onRemove: () => void;
  busy: boolean;
}) {
  const inputId = useId();
  const problem = pageProblem(page);
  const reading = page.status === "pending" && !page.readError;

  return (
    <li className="bg-card grid gap-4 rounded-xl border p-4 sm:grid-cols-[10rem_1fr]">
      <PagePhoto assessmentId={assessmentId} page={page} />
      <div className="min-w-0 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-navy font-medium">Page {position}</h3>
          <div className="flex gap-1">
            <Button
              type="button"
              variant="outline"
              size="icon"
              disabled={!canMove.earlier || busy}
              onClick={() => onMove(-1)}
              aria-label={`Move page ${position} earlier`}
            >
              <ArrowUp aria-hidden />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              disabled={!canMove.later || busy}
              onClick={() => onMove(1)}
              aria-label={`Move page ${position} later`}
            >
              <ArrowDown aria-hidden />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              disabled={busy}
              onClick={onRemove}
              aria-label={`Remove page ${position}`}
            >
              <Trash2 aria-hidden />
            </Button>
          </div>
        </div>
        {reading && (
          <p role="status" className="text-muted-foreground text-sm">
            Reading this page…
          </p>
        )}
        {problem && (
          <div role="alert" className="text-destructive space-y-2 text-sm">
            <p>{problem}</p>
            <Button type="button" variant="outline" size="sm" asChild disabled={busy}>
              <label htmlFor={inputId} className="cursor-pointer">
                Retake or choose another photo
              </label>
            </Button>
            <input
              id={inputId}
              type="file"
              accept="image/*,application/pdf"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) onReplace(file);
              }}
            />
          </div>
        )}
        {page.status === "read" && (
          <div className="space-y-1">
            <label htmlFor={`${inputId}-text`} className="text-sm font-medium">
              What we read on page {position}
            </label>
            <Textarea
              id={`${inputId}-text`}
              value={text}
              onChange={(e) => onText(e.target.value)}
              rows={8}
            />
            <p className="text-muted-foreground text-xs">
              Correct anything we got wrong. The marks follow this text.
            </p>
          </div>
        )}
      </div>
    </li>
  );
}
