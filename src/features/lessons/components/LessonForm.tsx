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
import { apiErrorMessage } from "@/store/apiError";
import {
  LANGUAGES,
  LESSON_DURATIONS,
  LESSON_INITIAL_VALUES,
  lessonSchema,
  TEACHING_STYLES,
  type LessonFormValues,
} from "../lessons.schema";

/**
 * The lesson note request. `onGenerate` starts the generation and settles
 * when it ends; a failure is shown here, so the teacher can fix and try again.
 */
export function LessonForm({
  onGenerate,
}: {
  onGenerate: (values: LessonFormValues) => Promise<unknown>;
}) {
  const { curricula } = useCurricula();
  const { requireAuth } = useAuthGate();

  return (
    <Form
      schema={lessonSchema}
      initialValues={LESSON_INITIAL_VALUES}
      aria-label="Lesson note details"
      onSubmit={async (values, helpers) => {
        helpers.setStatus(undefined);
        if (!requireAuth({ feature: "lesson", values, autoSubmit: true })) return;
        try {
          await onGenerate(values);
        } catch (error) {
          helpers.setStatus({ formError: apiErrorMessage(error) });
        }
      }}
    >
      <ResumePendingAction feature="lesson" />
      <ErrorSummary title="We couldn't create your lesson note" />
      <TeachingContextFields curricula={curricula} />
      <TextField
        name="topic"
        label="Topic"
        required
        placeholder="e.g. Fractions and decimals"
        maxLength={200}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <SelectField
          name="duration"
          label="Lesson length"
          options={LESSON_DURATIONS.map((d) => ({ value: d, label: d }))}
        />
        <SelectField name="teachingStyle" label="Teaching style" options={TEACHING_STYLES} />
        <SelectField
          name="language"
          label="Language"
          options={LANGUAGES.map((l) => ({ value: l, label: l }))}
        />
      </div>
      <TextareaField
        name="objectives"
        label="Learning objectives"
        placeholder="e.g. Students will add and subtract fractions with unlike denominators."
        maxLength={1000}
        rows={3}
      />
      <TextareaField
        name="instructions"
        label="Anything else?"
        placeholder="Prior knowledge, focus areas, materials you have in class…"
        maxLength={1000}
        rows={3}
      />
      <SubmitButton pendingLabel="Creating lesson note…">Create lesson note</SubmitButton>
    </Form>
  );
}
