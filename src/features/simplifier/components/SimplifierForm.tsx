"use client";

import { ResumePendingAction, useAuthGate } from "@/components/auth";
import {
  ErrorSummary,
  Form,
  SubmitButton,
  TeachingContextFields,
  TextareaField,
  useCurricula,
} from "@/components/forms";
import { TOOL_NOT_CONNECTED_MESSAGE } from "@/components/layout";
import { SIMPLIFIER_INITIAL_VALUES, simplifierSchema } from "../simplifier.schema";

/** The passage and the class who will read it. Wired to `POST /simplifications` in AI-16. */
export function SimplifierForm() {
  const { curricula } = useCurricula();
  const { requireAuth } = useAuthGate();

  return (
    <Form
      schema={simplifierSchema}
      initialValues={SIMPLIFIER_INITIAL_VALUES}
      aria-label="Passage to simplify"
      onSubmit={(values, helpers) => {
        helpers.setStatus(undefined);
        if (!requireAuth({ feature: "simplifier", values, autoSubmit: true })) return;
        helpers.setStatus({ formError: TOOL_NOT_CONNECTED_MESSAGE });
      }}
    >
      <ResumePendingAction feature="simplifier" />
      <ErrorSummary title="We couldn't simplify your passage" />
      <TeachingContextFields curricula={curricula} showSubject={false} />
      <TextareaField
        name="text"
        label="Passage"
        required
        description="Paste a textbook passage, article or notes. Teazy rewrites it for the class you chose."
        maxLength={8000}
        rows={10}
      />
      <SubmitButton pendingLabel="Simplifying…">Simplify</SubmitButton>
    </Form>
  );
}
