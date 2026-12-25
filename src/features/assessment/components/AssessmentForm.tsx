"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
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
import { apiErrorMessage } from "@/store/apiError";
import { useAddAssessmentPageMutation, useCreateAssessmentMutation } from "@/store/generated/api";
import { pageUpload, toCreateAssessmentBody } from "../assessment.request";
import {
  ASSESSMENT_INITIAL_VALUES,
  ASSESSMENT_TYPES,
  assessmentSchema,
  MARKING_STYLES,
  MAX_SCRIPT_PAGES,
} from "../assessment.schema";

/**
 * One script to mark: context, how to mark it, and the pages. Submitting
 * creates the script, then sends the pages one request each, so a page that
 * fails can be retried on its own. The teacher then checks the readings on the
 * script's own page (`/assessment?id=`).
 */
export function AssessmentForm() {
  const { curricula } = useCurricula();
  const { requireAuth } = useAuthGate();
  const router = useRouter();
  const [create] = useCreateAssessmentMutation();
  const [addPage] = useAddAssessmentPageMutation();

  return (
    <Form
      schema={assessmentSchema}
      initialValues={ASSESSMENT_INITIAL_VALUES}
      aria-label="Script to mark"
      onSubmit={async (values, helpers) => {
        helpers.setStatus(undefined);
        // Files can't be kept across sign-in; the teacher re-selects the pages.
        if (!requireAuth({ feature: "assessment", values, autoSubmit: false })) return;
        try {
          const { data } = await create({
            createAssessmentBody: toCreateAssessmentBody(values, curricula),
          }).unwrap();
          let failed = 0;
          for (const file of values.pages) {
            try {
              await addPage({ id: data.id, assessmentPageUploadBody: pageUpload(file) }).unwrap();
            } catch {
              failed += 1;
            }
          }
          if (failed > 0) {
            toast.error(
              `${failed} page${failed === 1 ? "" : "s"} didn't upload. You can add ${failed === 1 ? "it" : "them"} again on the next screen.`,
            );
          }
          router.replace(`/assessment?id=${data.id}`, { scroll: false });
        } catch (error) {
          helpers.setStatus({ formError: apiErrorMessage(error) });
        }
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
      <SubmitButton pendingLabel="Uploading pages…">Upload script</SubmitButton>
    </Form>
  );
}
