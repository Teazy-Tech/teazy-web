import type { Metadata } from "next";
import { Suspense } from "react";
import { FormSkeleton } from "@/components/forms";
import { ToolPage, toolById } from "@/components/layout";
import { QuizForm } from "@/features/quizzes";

export const metadata: Metadata = { title: "Quiz generator · Teazy AI" };

export default function QuizzesPage() {
  return (
    <ToolPage item={toolById("quizzes")} usage="quiz" connected={false}>
      <Suspense fallback={<FormSkeleton fields={5} />}>
        <QuizForm />
      </Suspense>
    </ToolPage>
  );
}
