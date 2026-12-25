"use client";

import { useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { apiErrorMessage } from "@/store/apiError";
import { useGetAssessmentQuery } from "@/store/generated/api";
import { isChecking, isWorking, POLL_MS } from "../assessment.status";
import { CheckPages } from "./CheckPages";
import { MarkingProgress } from "./MarkingProgress";
import { MarksReview } from "./MarksReview";

const STATE_LABEL = {
  uploaded: "Waiting for pages",
  ocr_pending: "Reading pages",
  ocr_failed: "Some pages need attention",
  ocr_done: "Check the pages",
  teacher_checked: "Ready to mark",
  marking: "Marking",
  marked: "Marked: please review",
  reviewed: "Approved",
  released: "Released",
} as const;

/**
 * One saved script, in whichever step it has reached. The page asks the
 * service again every few seconds while pages are being read or the script is
 * being marked, and stops when nothing is in progress.
 */
export function AssessmentView({ id }: { id: string }) {
  const { data, error, isLoading, refetch } = useGetAssessmentQuery({ id });
  const assessment = data?.data;
  const working = assessment ? isWorking(assessment) : false;

  // Ask again while pages are being read or the script is being marked; stop when nothing is.
  useEffect(() => {
    if (!working) return;
    const timer = setInterval(() => void refetch(), POLL_MS);
    return () => clearInterval(timer);
  }, [working, refetch]);

  if (isLoading)
    return <Skeleton className="h-64 w-full rounded-xl" aria-label="Loading your script" />;
  if (error || !assessment) {
    return (
      <p role="alert" className="text-destructive text-sm">
        {apiErrorMessage(error)}
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-navy text-xl font-semibold">{assessment.title}</h2>
        <p className="text-muted-foreground text-sm">
          {[
            assessment.studentName,
            assessment.subject,
            assessment.classLevel,
            assessment.curriculum,
          ]
            .filter(Boolean)
            .join(" · ")}{" "}
          · <span>{STATE_LABEL[assessment.state]}</span>
        </p>
      </header>
      {isChecking(assessment.state) || assessment.state === "teacher_checked" ? (
        <CheckPages key={assessment.pages.map((p) => p.id).join()} assessment={assessment} />
      ) : assessment.state === "marking" ? (
        <MarkingProgress pageCount={assessment.pages.length} />
      ) : (
        <MarksReview assessment={assessment} />
      )}
    </div>
  );
}
