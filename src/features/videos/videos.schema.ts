import { z } from "zod";

const required = (message: string) => z.string().trim().min(1, message);

/** The video request. Mirrors `POST /videos` (a queued job) once AI-17 publishes it. */
export const videoSchema = z.object({
  curriculumId: required("Choose a curriculum"),
  classLevel: required("Choose a class"),
  subjectId: required("Choose a subject"),
  prompt: required("Describe what the video should teach").max(
    600,
    "Keep the description under 600 characters",
  ),
});

export type VideoFormValues = z.input<typeof videoSchema>;

export const VIDEO_INITIAL_VALUES: VideoFormValues = {
  curriculumId: "",
  classLevel: "",
  subjectId: "",
  prompt: "",
};
