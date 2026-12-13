import type { Metadata } from "next";
import { Suspense } from "react";
import { FormSkeleton } from "@/components/forms";
import { ToolPage, toolById } from "@/components/layout";
import { LessonForm } from "@/features/lessons";

export const metadata: Metadata = { title: "Lesson notes · Teazy AI" };

export default function LessonsPage() {
  return (
    <ToolPage item={toolById("lessons")} usage="lesson" connected={false}>
      <Suspense fallback={<FormSkeleton fields={6} />}>
        <LessonForm />
      </Suspense>
    </ToolPage>
  );
}
