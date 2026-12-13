"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { OutputToolbar } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { downloadLessonPdf, downloadLessonWord, toPlainText } from "@/lib/export";
import type { Quiz } from "@/store/generated/api";
import { quizToMarkdown } from "../quizzes.markdown";
import { quizSubtitle } from "../quizzes.request";
import { QuizDocument } from "./QuizDocument";

/**
 * A saved quiz with the shared toolbar (Copy · PDF · Word · Print). "Show
 * answer key" adds the key, on its own page, to what is on screen, printed
 * and downloaded; leave it hidden to hand out the questions alone.
 */
export function QuizOutput({ quiz }: { quiz: Quiz }) {
  const [showKey, setShowKey] = useState(false);
  const Icon = showKey ? EyeOff : Eye;
  const exportable = () => ({
    title: quiz.title,
    subtitle: quizSubtitle(quiz),
    markdown: quizToMarkdown(quiz, { withKey: showKey }),
  });

  return (
    <section
      aria-labelledby="quiz-title"
      className="bg-card rounded-xl border p-5 sm:p-6 print:border-0 print:p-0"
    >
      <h2 id="quiz-title" className="text-navy text-xl font-bold">
        {quiz.title}
      </h2>
      <p className="text-muted-foreground mt-1 text-sm">{quizSubtitle(quiz)}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2 print:hidden">
        <OutputToolbar
          label="Quiz actions"
          getText={() => toPlainText(exportable().markdown)}
          onDownloadPdf={() => downloadLessonPdf(exportable())}
          onDownloadWord={() => downloadLessonWord(exportable())}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-pressed={showKey}
          onClick={() => setShowKey((shown) => !shown)}
        >
          <Icon aria-hidden />
          {showKey ? "Hide answer key" : "Show answer key"}
        </Button>
      </div>
      <div className="mt-5">
        <QuizDocument quiz={quiz} showKey={showKey} />
      </div>
    </section>
  );
}
