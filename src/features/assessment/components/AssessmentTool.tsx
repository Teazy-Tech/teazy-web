"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { FormSkeleton } from "@/components/forms";
import { AssessmentForm } from "./AssessmentForm";
import { AssessmentView } from "./AssessmentView";

function AssessmentToolInner() {
  const id = useSearchParams().get("id");
  return id ? <AssessmentView key={id} id={id} /> : <AssessmentForm />;
}

/**
 * Mark a script: the form for a new one, or, with `?id=`, a saved script in
 * whichever step it has reached. The id in the address means a reload, or the
 * workspace, brings the script back.
 */
export function AssessmentTool() {
  return (
    <Suspense fallback={<FormSkeleton fields={7} />}>
      <AssessmentToolInner />
    </Suspense>
  );
}
