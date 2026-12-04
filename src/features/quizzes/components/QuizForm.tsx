"use client";

import { ResumePendingAction, useAuthGate } from "@/components/auth";
import {
  ErrorSummary,
  Form,
  SelectField,
  SubmitButton,
  TeachingContextFields,
  TextareaField,
  TextField,
  useCurricula,
} from "@/components/forms";
import { TOOL_NOT_CONNECTED_MESSAGE } from "@/components/layout";
import {
  QUESTION_COUNTS,
  QUESTION_TYPES,
  QUIZ_INITIAL_VALUES,
  quizSchema,
} from "../quizzes.schema";

/** The quiz request. Generation is wired to `POST /quizzes` in AI-11. */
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
      <TextField
        name="topic"
        label="Topic"
        required
        placeholder="e.g. Photosynthesis, fractions, the Nigerian Civil War"
        maxLength={200}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          name="questionCount"
          label="Number of questions"
          options={QUESTION_COUNTS.map((n) => ({ value: n, label: n }))}
        />
        <SelectField name="questionType" label="Question type" options={QUESTION_TYPES} />
      </div>
      <TextareaField
        name="notes"
        label="Lesson notes or focus"
        description="Paste a lesson note to quiz exactly what you taught."
        maxLength={5000}
        rows={5}
      />
      <SubmitButton pendingLabel="Creating quiz…">Create quiz</SubmitButton>
    </Form>
  );
}
