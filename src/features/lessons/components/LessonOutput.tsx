"use client";

import { useRef, useState } from "react";
import { OutputToolbar } from "@/components/layout";
import { Textarea } from "@/components/ui/textarea";
import { downloadLessonPdf, downloadLessonWord, toPlainText } from "@/lib/export";
import type { Lesson } from "@/store/generated/api";
import { useLessonSave } from "../hooks/useLessonSave";
import { lessonSubtitle } from "../lessons.request";
import { LessonDocument } from "./LessonDocument";

/**
 * A saved lesson note with the shared toolbar (Copy · Edit · PDF · Word ·
 * Print · Saved). Editing changes the text in place and saves it a moment
 * after the teacher stops typing. Mount it with `key={lesson.id}` so a
 * different lesson starts fresh.
 */
export function LessonOutput({ lesson }: { lesson: Lesson }) {
  const [content, setContent] = useState(lesson.content);
  const [editing, setEditing] = useState(false);
  // The last text that was sent to be saved, so a blank edit can be undone.
  const lastSaved = useRef(lesson.content);
  const save = useLessonSave(lesson.id);
  const exportable = {
    title: lesson.title,
    subtitle: lessonSubtitle(lesson),
    markdown: content,
  };

  return (
    <section
      aria-labelledby="lesson-title"
      className="bg-card rounded-xl border p-5 sm:p-6 print:border-0 print:p-0"
    >
      <h2 id="lesson-title" className="text-navy text-xl font-bold">
        {lesson.title}
      </h2>
      <OutputToolbar
        label="Lesson actions"
        className="mt-3 print:hidden"
        getText={() => toPlainText(content)}
        editing={editing}
        onEditChange={(next) => {
          setEditing(next);
          if (next) return;
          // The API rejects an empty note, so leaving with nothing typed puts the last
          // saved text back instead of showing text that was never saved.
          if (!content.trim()) setContent(lastSaved.current);
          void save.flush();
        }}
        onDownloadPdf={() => downloadLessonPdf(exportable)}
        onDownloadWord={() => downloadLessonWord(exportable)}
        saveStatus={save.status}
        onRetrySave={save.retry}
      />
      <div className="mt-5">
        {editing ? (
          <>
            <Textarea
              aria-label="Lesson note text"
              value={content}
              rows={24}
              className="font-mono text-sm"
              aria-invalid={!content.trim()}
              aria-describedby={content.trim() ? undefined : "lesson-blank"}
              onChange={(event) => {
                setContent(event.target.value);
                // The API rejects an empty note, so nothing is saved until there is text.
                if (event.target.value.trim()) {
                  lastSaved.current = event.target.value;
                  save.queue(event.target.value);
                }
              }}
            />
            {!content.trim() && (
              <p id="lesson-blank" role="alert" className="text-destructive mt-2 text-sm">
                A lesson note can&apos;t be empty. Add some text to save it; leaving now keeps the
                last saved note.
              </p>
            )}
          </>
        ) : (
          <LessonDocument markdown={content} />
        )}
      </div>
    </section>
  );
}
