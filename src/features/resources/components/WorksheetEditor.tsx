"use client";

import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Worksheet } from "@/store/generated/api";
import { replaceAt, without } from "../resources.edit";
import { AreaBox, NumberBox, TextBox } from "./EditorFields";

type Question = Worksheet["sections"][number]["questions"][number];

/**
 * Edits the worksheet's words: each section's heading and instructions, and
 * each question's text, marks, answer choices and answer. The layout (what kind
 * of question it is) is not changed here. At least one question must stay.
 */
export function WorksheetEditor({
  worksheet,
  onChange,
}: {
  worksheet: Worksheet;
  onChange: (worksheet: Worksheet) => void;
}) {
  const total = worksheet.sections.reduce((n, s) => n + s.questions.length, 0);
  let number = 0;

  const setSection = (index: number, patch: Partial<Worksheet["sections"][number]>) =>
    onChange({
      ...worksheet,
      sections: replaceAt(worksheet.sections, index, { ...worksheet.sections[index]!, ...patch }),
    });
  const setQuestion = (s: number, q: number, patch: Partial<Question>) => {
    const section = worksheet.sections[s]!;
    setSection(s, {
      questions: replaceAt(section.questions, q, { ...section.questions[q]!, ...patch }),
    });
  };

  return (
    <div className="space-y-8">
      <AreaBox
        label="Instructions for the whole worksheet"
        value={worksheet.instructions}
        onChange={(instructions) => onChange({ ...worksheet, instructions })}
      />
      {worksheet.sections.map((section, s) => (
        <fieldset key={s} className="space-y-4 rounded-lg border p-4">
          <legend className="px-1 text-sm font-medium">Section {s + 1}</legend>
          <TextBox
            label={`Heading of section ${s + 1}`}
            value={section.heading}
            onChange={(heading) => setSection(s, { heading })}
          />
          <AreaBox
            label={`Instructions for section ${s + 1}`}
            value={section.instructions}
            rows={2}
            onChange={(instructions) => setSection(s, { instructions })}
          />
          {section.questions.map((q, i) => {
            const n = ++number;
            return (
              <div key={i} className="space-y-3 border-t pt-4">
                <AreaBox
                  label={`Question ${n}`}
                  value={q.prompt}
                  rows={2}
                  onChange={(prompt) => setQuestion(s, i, { prompt })}
                />
                {q.options.map((option, o) => (
                  <TextBox
                    key={o}
                    label={`Choice ${"ABCDEFGH"[o] ?? o + 1} for question ${n}`}
                    value={option}
                    onChange={(value) =>
                      setQuestion(s, i, { options: replaceAt(q.options, o, value) })
                    }
                  />
                ))}
                <div className="flex flex-wrap items-end gap-3">
                  <NumberBox
                    label={`Marks for question ${n}`}
                    value={q.marks}
                    onChange={(marks) => setQuestion(s, i, { marks })}
                  />
                  <TextBox
                    className="min-w-48 flex-1"
                    label={`Answer to question ${n}`}
                    value={q.answer}
                    onChange={(answer) => setQuestion(s, i, { answer })}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove question ${n}`}
                    disabled={total <= 1}
                    onClick={() => setSection(s, { questions: without(section.questions, i) })}
                  >
                    <Trash2 aria-hidden />
                  </Button>
                </div>
              </div>
            );
          })}
        </fieldset>
      ))}
    </div>
  );
}
