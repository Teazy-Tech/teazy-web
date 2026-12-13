"use client";

import { useCallback, useEffect, useReducer, useRef } from "react";
import { useAppDispatch } from "@/store/hooks";
import { api, type CreateLessonBody, type Lesson } from "@/store/generated/api";
import { streamLesson } from "../lessons.stream";

export type LessonGeneration =
  { status: "idle" } | { status: "streaming"; text: string } | { status: "done"; lesson: Lesson };

type Action =
  | { type: "start" }
  | { type: "text"; text: string }
  | { type: "done"; lesson: Lesson }
  | { type: "stop" };

function reducer(state: LessonGeneration, action: Action): LessonGeneration {
  switch (action.type) {
    case "start":
      return { status: "streaming", text: "" };
    case "text":
      return state.status === "streaming" ? { ...state, text: state.text + action.text } : state;
    case "done":
      return { status: "done", lesson: action.lesson };
    case "stop":
      return { status: "idle" };
  }
}

/**
 * Generates a lesson note and holds what has streamed so far (WEB-10).
 *
 * `generate` resolves with the saved lesson and throws the `ApiError` when
 * generation fails; a failed generation is not saved and uses no allowance, so
 * the half-written text is dropped and the state returns to idle. `stop`
 * cancels the request. The usage panel refreshes once a lesson is saved.
 */
export function useLessonGeneration() {
  const [state, dispatch] = useReducer(reducer, { status: "idle" });
  const appDispatch = useAppDispatch();
  const controller = useRef<AbortController | null>(null);

  const stop = useCallback(() => {
    controller.current?.abort();
    controller.current = null;
    dispatch({ type: "stop" });
  }, []);

  useEffect(() => () => controller.current?.abort(), []);

  const generate = useCallback(
    async (body: CreateLessonBody): Promise<Lesson | null> => {
      controller.current?.abort();
      const own = new AbortController();
      controller.current = own;
      dispatch({ type: "start" });
      try {
        const lesson = await streamLesson(body, {
          signal: own.signal,
          onText: (text) => dispatch({ type: "text", text }),
        });
        dispatch({ type: "done", lesson });
        appDispatch(api.util.invalidateTags(["usage", "workspace"]));
        return lesson;
      } catch (error) {
        if (own.signal.aborted) return null;
        dispatch({ type: "stop" });
        throw error;
      } finally {
        if (controller.current === own) controller.current = null;
      }
    },
    [appDispatch],
  );

  return { state, generate, stop };
}
