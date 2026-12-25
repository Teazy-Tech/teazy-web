"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiErrorMessage } from "@/store/apiError";
import {
  useApproveAssessmentMutation,
  useReleaseAssessmentMutation,
  useUpdateAssessmentMarksMutation,
  type Assessment,
} from "@/store/generated/api";
import { FlagList } from "./FlagList";

const date = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  });

/**
 * The marked script, for the teacher to review: every question's mark can be
 * changed, with a reason that is kept (who, when, old and new). Marks are
 * released to the student only after the teacher approves them, and can't be
 * changed after release.
 */
export function MarksReview({ assessment }: { assessment: Assessment }) {
  const marking = assessment.marking;
  const [awarded, setAwarded] = useState<Record<string, string>>({});
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [save, saving] = useUpdateAssessmentMarksMutation();
  const [approve, approving] = useApproveAssessmentMutation();
  const [release, releasing] = useReleaseAssessmentMutation();
  if (!marking) return null;

  const editable = assessment.state === "marked" || assessment.state === "reviewed";
  const changed = marking.perQuestion.filter(
    (q) => awarded[q.questionId] !== undefined && Number(awarded[q.questionId]) !== q.awarded,
  );
  const invalid = (q: (typeof changed)[number]) => {
    const value = Number(awarded[q.questionId]);
    return (
      Number.isNaN(value) ||
      value < 0 ||
      value > q.max ||
      (value * 2) % 1 !== 0 ||
      !(reasons[q.questionId] ?? "").trim()
    );
  };

  async function run(action: () => Promise<unknown>, done: string) {
    setError(null);
    try {
      await action();
      toast.success(done);
    } catch (e) {
      setError(apiErrorMessage(e));
    }
  }

  return (
    <div className="space-y-6">
      <section aria-label="Result" className="bg-card rounded-xl border p-5">
        <p className="text-3xl font-bold">
          {marking.total}{" "}
          <span className="text-muted-foreground text-lg font-normal">
            out of {marking.maxTotal}
          </span>
        </p>
        <p className="text-muted-foreground text-sm">
          {marking.percentage}% · Grade {marking.grade} · {marking.confidence}% sure
        </p>
        {marking.manualReviewRecommended && (
          <p role="note" className="mt-3 text-sm font-medium text-amber-800 dark:text-amber-300">
            We recommend you check these marks yourself before approving.
          </p>
        )}
        <p className="mt-3 text-sm">{marking.summary}</p>
      </section>
      <FlagList flags={assessment.flags} />
      <section aria-label="Marks by question" className="space-y-3">
        {marking.perQuestion.map((q) => {
          const edited = changed.some((c) => c.questionId === q.questionId);
          return (
            <div key={q.questionId} className="bg-card space-y-2 rounded-xl border p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-medium">Question {q.number}</h3>
                <label className="flex items-center gap-2 text-sm">
                  <span>Mark for question {q.number}</span>
                  <Input
                    type="number"
                    inputMode="decimal"
                    step={0.5}
                    min={0}
                    max={q.max}
                    disabled={!editable}
                    value={awarded[q.questionId] ?? String(q.awarded)}
                    onChange={(e) => setAwarded((a) => ({ ...a, [q.questionId]: e.target.value }))}
                    className="w-20"
                  />
                  <span>of {q.max}</span>
                </label>
              </div>
              {q.studentAnswer && (
                <p className="text-muted-foreground text-sm">Answer: {q.studentAnswer}</p>
              )}
              {q.feedback && <p className="text-sm">{q.feedback}</p>}
              {edited && (
                <label className="block text-sm">
                  <span className="font-medium">
                    Why are you changing question {q.number}? (required)
                  </span>
                  <Input
                    value={reasons[q.questionId] ?? ""}
                    onChange={(e) => setReasons((r) => ({ ...r, [q.questionId]: e.target.value }))}
                    maxLength={1000}
                  />
                </label>
              )}
            </div>
          );
        })}
      </section>
      {assessment.reviews.length > 0 && (
        <section aria-label="Changes to the marks" className="text-sm">
          <h3 className="font-medium">Changes made to the marks</h3>
          <ul className="mt-2 space-y-1">
            {assessment.reviews.map((r, i) => (
              <li key={`${r.questionId}-${i}`}>
                Question {r.questionId}: {r.oldAwarded} to {r.newAwarded} · {date(r.changedAt)} ·{" "}
                {r.reason}
              </li>
            ))}
          </ul>
        </section>
      )}
      {error && (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      )}
      {assessment.state === "released" ? (
        <p role="status" className="text-sm font-medium">
          Released {assessment.releasedAt ? date(assessment.releasedAt) : ""}. The marks can no
          longer be changed.
        </p>
      ) : (
        <div className="flex flex-wrap gap-3">
          {changed.length > 0 && (
            <Button
              type="button"
              disabled={saving.isLoading || changed.some(invalid)}
              onClick={() =>
                void run(async () => {
                  await save({
                    id: assessment.id,
                    updateAssessmentMarksBody: {
                      changes: changed.map((q) => ({
                        questionId: q.questionId,
                        awarded: Number(awarded[q.questionId]),
                        reason: reasons[q.questionId].trim(),
                      })),
                    },
                  }).unwrap();
                  setAwarded({});
                  setReasons({});
                }, "Marks saved.")
              }
            >
              Save changes
            </Button>
          )}
          {assessment.state === "marked" && (
            <Button
              type="button"
              variant={changed.length ? "outline" : "default"}
              disabled={approving.isLoading || changed.length > 0}
              onClick={() =>
                void run(() => approve({ id: assessment.id }).unwrap(), "Marks approved.")
              }
            >
              Approve marks
            </Button>
          )}
          {assessment.state === "reviewed" && (
            <Button
              type="button"
              disabled={releasing.isLoading || changed.length > 0}
              onClick={() =>
                void run(() => release({ id: assessment.id }).unwrap(), "Marks released.")
              }
            >
              Release marks
            </Button>
          )}
          {changed.length > 0 && (
            <p className="text-muted-foreground self-center text-sm">
              Save your changes before approving.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
