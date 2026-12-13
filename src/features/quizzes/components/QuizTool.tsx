"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { FormSkeleton, useCurricula } from "@/components/forms";
import { Skeleton } from "@/components/ui/skeleton";
import { apiErrorMessage } from "@/store/apiError";
import { api, useCreateQuizMutation, useGetQuizQuery } from "@/store/generated/api";
import { useAppDispatch } from "@/store/hooks";
import { toCreateQuizBody } from "../quizzes.request";
import { QuizForm } from "./QuizForm";
import { QuizOutput } from "./QuizOutput";

/**
 * The quiz page (WEB-11): the form, then the quiz with its toolbar. A saved
 * quiz's id goes in the address (`/quizzes?id=…`), so reloading, or opening it
 * from the workspace, brings it back. The form is hidden when printing.
 */
function QuizToolInner() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const savedId = useSearchParams().get("id");
  const { curricula } = useCurricula();
  const [createQuiz] = useCreateQuizMutation();
  const saved = useGetQuizQuery({ id: savedId ?? "" }, { skip: !savedId });
  const quiz = saved.currentData?.data;

  return (
    <div className="space-y-8">
      <div className="print:hidden">
        <QuizForm
          onGenerate={async (values) => {
            const { data } = await createQuiz({
              createQuizBody: toCreateQuizBody(values, curricula),
            }).unwrap();
            dispatch(api.util.invalidateTags(["usage", "workspace"]));
            router.replace(`/quizzes?id=${data.id}`, { scroll: false });
          }}
        />
      </div>
      {quiz && <QuizOutput key={quiz.id} quiz={quiz} />}
      {savedId && saved.isLoading && (
        <Skeleton className="h-64 w-full rounded-xl" aria-label="Loading your quiz" />
      )}
      {savedId && saved.isError && (
        <p role="alert" className="text-destructive text-sm">
          {apiErrorMessage(saved.error)}
        </p>
      )}
    </div>
  );
}

export function QuizTool() {
  return (
    <Suspense fallback={<FormSkeleton fields={5} />}>
      <QuizToolInner />
    </Suspense>
  );
}
