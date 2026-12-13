"use client";

import { ResumePendingAction, useAuthGate } from "@/components/auth";
import {
  ErrorSummary,
  Form,
  SubmitButton,
  TeachingContextFields,
  TextareaField,
  TextField,
  useCurricula,
} from "@/components/forms";
import { TOOL_NOT_CONNECTED_MESSAGE } from "@/components/layout";
import { LESSON_CONTENT_USED_CHARS, QUIZ_INITIAL_VALUES, quizSchema } from "../quizzes.schema";

/** The quiz request: lesson notes in, quiz out. Generation is wired to `POST /quizzes` (AI-11). */
export function QuizForm() {
  const { curricula } = useCurricula();
  const { requireAuth } = useAuthGate();

  return (
    <Form
      schema={quizSchema}
      initialValues={QUIZ_INITIAL_VALUES}
      aria-label="Quiz details"
      onSubmit={(values, helpers) => {
        helpers.setStatus(undefined);
        if (!requireAuth({ feature: "quiz", values, autoSubmit: true })) return;
        helpers.setStatus({ formError: TOOL_NOT_CONNECTED_MESSAGE });
      }}
    >
      <ResumePendingAction feature="quiz" />
      <ErrorSummary title="We couldn't create your quiz" />
      <TeachingContextFields curricula={curricula} />
      <TextareaField
        name="lessonContent"
        label="Lesson notes"
        required
        description={`The quiz is made from your lesson notes. Only the first ${LESSON_CONTENT_USED_CHARS.toLocaleString("en-US")} characters are used, so put the most important teaching first.`}
        maxLength={100_000}
        rows={10}
      />
      <TextField
        name="topic"
        label="Topic (optional)"
        placeholder="e.g. Photosynthesis, fractions"
        description="Names the quiz. Leave it blank to use the subject."
        maxLength={300}
      />
      <SubmitButton pendingLabel="Creating quiz…">Create quiz</SubmitButton>
    </Form>
  );
}
