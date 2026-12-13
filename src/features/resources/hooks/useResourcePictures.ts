"use client";

import { useState } from "react";
import { apiErrorMessage } from "@/store/apiError";
import { useCreateResourceImagesMutation, type Resource } from "@/store/generated/api";
import { chunk, pictureSlots } from "../resources.pictures";

export type Picture = string | null;
type Status = "idle" | "working" | "done" | "error";

/**
 * Makes the pictures for a slide deck or worksheet with `POST /resources/images`.
 * `images[i]` belongs to slot i (slide or question) and is null when it failed
 * or wasn't asked for. Running again only asks for the slots still missing, so
 * it works as "retry". Pictures made for a different number of slots (after a
 * slide or question was removed) are dropped rather than shown on the wrong one.
 */
export function useResourcePictures(resource: Resource) {
  const [create] = useCreateResourceImagesMutation();
  const [state, setState] = useState<{ status: Status; images: Picture[]; error?: string }>({
    status: "idle",
    images: [],
  });
  const style = resource.kind === "worksheet" ? "worksheet" : "slides";
  const topic = resource.metadata.topic || resource.title;

  async function run(content: NonNullable<Resource["content"]>) {
    const prompts = pictureSlots(resource.kind, content);
    const have = state.images.length === prompts.length ? state.images : [];
    const missing = prompts.map((p, i) => i).filter((i) => prompts[i] && !have[i]);
    const images: Picture[] = prompts.map((_, i) => have[i] ?? null);
    setState({ status: "working", images });
    try {
      for (const group of chunk(missing)) {
        const { data } = await create({
          resourceImagesBody: { prompts: group.map((i) => prompts[i]), topic, style },
        }).unwrap();
        group.forEach((slot, n) => (images[slot] = data.images[n] ?? null));
        setState({ status: "working", images: [...images] });
      }
      const failed = missing.some((i) => !images[i]);
      setState({
        status: failed ? "error" : "done",
        images,
        error: failed ? "Some pictures could not be made." : undefined,
      });
    } catch (error) {
      setState({ status: "error", images: [...images], error: apiErrorMessage(error) });
    }
  }

  return { ...state, run };
}
