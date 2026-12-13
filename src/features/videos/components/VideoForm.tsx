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
import { VIDEO_INITIAL_VALUES, videoSchema } from "../videos.schema";

/** The animated video request. Wired to the `POST /videos` job and its polling in AI-17. */
export function VideoForm() {
  const { curricula } = useCurricula();
  const { requireAuth } = useAuthGate();

  return (
    <Form
      schema={videoSchema}
      initialValues={VIDEO_INITIAL_VALUES}
      aria-label="Video details"
      onSubmit={(values, helpers) => {
        helpers.setStatus(undefined);
        if (!requireAuth({ feature: "video", values, autoSubmit: true })) return;
        helpers.setStatus({ formError: TOOL_NOT_CONNECTED_MESSAGE });
      }}
    >
      <ResumePendingAction feature="video" />
      <ErrorSummary title="We couldn't start your video" />
      <TeachingContextFields curricula={curricula} />
      <TextareaField
        name="prompt"
        label="What should the video teach?"
        required
        description="Teazy plans the scenes and narration, then animates a narrated video."
        placeholder="e.g. How the water cycle works, from evaporation to rainfall"
        maxLength={600}
        rows={4}
      />
      <SubmitButton pendingLabel="Starting video…">Create video</SubmitButton>
    </Form>
  );
}
