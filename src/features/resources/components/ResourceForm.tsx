"use client";

import type { z } from "zod";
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
  ASSIGNMENT_TYPES,
  RESOURCE_INITIAL_VALUES,
  RUBRIC_LEVELS,
  rubricSchema,
  SLIDE_COUNTS,
  slidesSchema,
  WORKSHEET_QUESTION_COUNTS,
  worksheetSchema,
  type ResourceFormValues,
  type ResourceKind,
} from "../resources.schema";

const COPY = {
  worksheet: {
    label: "Worksheet details",
    topicLabel: "Topic",
    placeholder: "e.g. Fractions: adding unlike denominators",
    submit: "Create worksheet",
    pending: "Creating worksheet…",
    error: "We couldn't create your worksheet",
  },
  slides: {
    label: "Presentation details",
    topicLabel: "Topic",
    placeholder: "e.g. Photosynthesis",
    submit: "Create slides",
    pending: "Creating slides…",
    error: "We couldn't create your slides",
  },
  rubric: {
    label: "Rubric details",
    topicLabel: "Assignment",
    placeholder: "e.g. 500-word argumentative essay on climate change",
    submit: "Create rubric",
    pending: "Creating rubric…",
    error: "We couldn't create your rubric",
  },
} as const;

const SCHEMAS = { worksheet: worksheetSchema, slides: slidesSchema, rubric: rubricSchema };

const toOptions = (values: readonly string[]) => values.map((v) => ({ value: v, label: v }));

/**
 * Worksheet, slides and rubric requests (WEB-14): one form, the fields that
 * differ per kind. `onGenerate` makes the resource and settles when it is
 * saved; a failure is shown here so the teacher can try again.
 */
export function ResourceForm({
  kind,
  onGenerate,
}: {
  kind: ResourceKind;
  onGenerate: (values: ResourceFormValues) => Promise<unknown>;
}) {
  const { curricula } = useCurricula();
  const { requireAuth } = useAuthGate();
  const copy = COPY[kind];
  const schema: z.ZodType<Record<string, string>, Record<string, string>> = SCHEMAS[kind];

  return (
    <Form
      schema={schema}
      initialValues={RESOURCE_INITIAL_VALUES[kind]}
      aria-label={copy.label}
      onSubmit={async (values, helpers) => {
        helpers.setStatus(undefined);
        if (!requireAuth({ feature: kind, values, autoSubmit: true })) return;
        try {
          await onGenerate(values);
        } catch (error) {
          helpers.setStatus({ formError: apiErrorMessage(error) });
        }
      }}
    >
      <ResumePendingAction feature={kind} />
      <ErrorSummary title={copy.error} />
      <TeachingContextFields curricula={curricula} />
      <TextField
        name="topic"
        label={copy.topicLabel}
        required
        placeholder={copy.placeholder}
        maxLength={300}
      />
      {kind === "worksheet" && (
        <SelectField
          name="questionCount"
          label="Number of questions"
          options={toOptions(WORKSHEET_QUESTION_COUNTS)}
          className="sm:max-w-xs"
        />
      )}
      {kind === "slides" && (
        <SelectField
          name="slideCount"
          label="Number of slides"
          options={toOptions(SLIDE_COUNTS)}
          className="sm:max-w-xs"
        />
      )}
      {kind === "rubric" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField name="assignmentType" label="Assignment type" options={ASSIGNMENT_TYPES} />
          <SelectField
            name="levels"
            label="Performance levels"
            options={toOptions(RUBRIC_LEVELS)}
          />
        </div>
      )}
      <TextareaField
        name="details"
        label="Extra details"
        placeholder="Focus areas, marks, what your students already know…"
        maxLength={3000}
        rows={4}
      />
      <SubmitButton pendingLabel={copy.pending}>{copy.submit}</SubmitButton>
    </Form>
  );
}
