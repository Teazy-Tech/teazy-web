"use client";

import { ResumePendingAction, useAuthGate } from "@/components/auth";
import {
  ErrorSummary,
  FileUploadField,
  Form,
  SelectField,
  SubmitButton,
  TeachingContextFields,
  TextareaField,
  useCurricula,
} from "@/components/forms";
import { TOOL_NOT_CONNECTED_MESSAGE } from "@/components/layout";
import {
  ASSESSMENT_INITIAL_VALUES,
  ASSESSMENT_TYPES,
  assessmentSchema,
  MARKING_STYLES,
  MAX_SCRIPT_PAGES,
} from "../assessment.schema";

/**
 * One script to mark: context, how to mark it, and the pages. Upload, OCR,
 * marking, review and release are wired to the assessments API in WEB-16.
 */
export function AssessmentForm() {
  const { curricula } = useCurricula();
  const { requireAuth } = useAuthGate();

  return (
    <Form
      schema={assessmentSchema}
      initialValues={ASSESSMENT_INITIAL_VALUES}
      aria-label="Script to mark"
      onSubmit={(values, helpers) => {
        helpers.setStatus(undefined);
        // Files can't be kept across sign-in; the teacher re-selects the pages.
        if (!requireAuth({ feature: "assessment", values, autoSubmit: false })) return;
        helpers.setStatus({ formError: TOOL_NOT_CONNECTED_MESSAGE });
      }}
    >
      <ResumePendingAction feature="assessment" />
      <ErrorSummary title="We couldn't mark this script" />
      <TeachingContextFields curricula={curricula} />
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField name="assessmentType" label="Assessment type" options={ASSESSMENT_TYPES} />
        <SelectField name="markingStyle" label="Marking style" options={MARKING_STYLES} />
      </div>
      <TextareaField
        name="questionPaper"
        label="Question paper"
        description="Paste the questions so marks follow what was asked."
        maxLength={10000}
        rows={4}
      />
      <TextareaField
        name="markingScheme"
        label="Marking scheme"
        description="Paste your scheme to mark against it; otherwise Teazy proposes one for you to check."
        maxLength={10000}
        rows={4}
      />
      <FileUploadField
        name="pages"
        label="Script pages"
        required
        description={`Photos or a PDF, up to ${MAX_SCRIPT_PAGES} pages, in page order.`}
        maxFiles={MAX_SCRIPT_PAGES}
        allowCamera
        checkQuality
      />
      <SubmitButton pendingLabel="Uploading script…">Mark script</SubmitButton>
    </Form>
  );
}
