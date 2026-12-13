"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { FormSkeleton, useCurricula } from "@/components/forms";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiErrorMessage } from "@/store/apiError";
import { useGetLessonQuery } from "@/store/generated/api";
import { useLessonGeneration } from "../hooks/useLessonGeneration";
import { toCreateLessonBody } from "../lessons.request";
import { LessonDocument } from "./LessonDocument";
import { LessonForm } from "./LessonForm";
import { LessonOutput } from "./LessonOutput";

/**
 * The lesson notes page (WEB-10): the form, the note as it is written, then
 * the saved note with its toolbar and editor. A saved note's id goes in the
 * address (`/lessons?id=…`), so reloading, or opening it from the workspace,
 * brings the note back.
 */
function LessonToolInner() {
  const router = useRouter();
  const savedId = useSearchParams().get("id");
  const { curricula } = useCurricula();
  const { state, generate, stop } = useLessonGeneration();
  const saved = useGetLessonQuery({ id: savedId ?? "" }, { skip: !savedId });

  const lesson = state.status === "done" ? state.lesson : saved.currentData?.data;

  return (
    <div className="space-y-8">
      <LessonForm
        onGenerate={async (values) => {
          const created = await generate(toCreateLessonBody(values, curricula));
          if (created) router.replace(`/lessons?id=${created.id}`, { scroll: false });
        }}
      />
      {state.status === "streaming" && (
        <section
          aria-label="Your lesson note, being written"
          className="bg-card rounded-xl border p-5 sm:p-6"
        >
          <div className="flex items-center justify-between gap-3">
            <p role="status" className="text-muted-foreground text-sm">
              Writing your lesson note…
            </p>
            <Button type="button" variant="outline" size="sm" onClick={stop}>
              Stop
            </Button>
          </div>
          <div className="mt-4">
            <LessonDocument markdown={state.text} />
          </div>
        </section>
      )}
      {state.status !== "streaming" && lesson && <LessonOutput key={lesson.id} lesson={lesson} />}
      {state.status === "idle" && savedId && saved.isLoading && (
        <Skeleton className="h-64 w-full rounded-xl" aria-label="Loading your lesson note" />
      )}
      {state.status === "idle" && savedId && saved.isError && (
        <p role="alert" className="text-destructive text-sm">
          {apiErrorMessage(saved.error)}
        </p>
      )}
    </div>
  );
}

export function LessonTool() {
  return (
    <Suspense fallback={<FormSkeleton fields={6} />}>
      <LessonToolInner />
    </Suspense>
  );
}
