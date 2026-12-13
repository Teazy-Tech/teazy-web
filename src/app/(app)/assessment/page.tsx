import type { Metadata } from "next";
import { Suspense } from "react";
import { FormSkeleton } from "@/components/forms";
import { ToolPage, toolById } from "@/components/layout";
import { AssessmentForm } from "@/features/assessment";

export const metadata: Metadata = { title: "Mark a script · Teazy AI" };

export default function AssessmentPage() {
  return (
    <ToolPage item={toolById("assessment")} usage="assessment" connected={false}>
      <Suspense fallback={<FormSkeleton fields={7} />}>
        <AssessmentForm />
      </Suspense>
    </ToolPage>
  );
}
