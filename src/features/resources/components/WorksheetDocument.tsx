import Image from "next/image";
import type { Worksheet } from "@/store/generated/api";
import type { Picture } from "../hooks/useResourcePictures";

type Question = Worksheet["sections"][number]["questions"][number];

const LETTERS = "ABCDEFGH";
const marks = (n: number) => `${n} ${n === 1 ? "mark" : "marks"}`;

/** The space left for the pupil's answer, by question type. */
function AnswerSpace({ q }: { q: Question }) {
  if (q.options.length) {
    return (
      <ul className="mt-1.5 space-y-0.5">
        {q.options.map((o, i) => (
          <li key={i}>
            <span className="font-medium">{LETTERS[i] ?? i + 1}.</span> {o}
          </li>
        ))}
      </ul>
    );
  }
  if (q.left.length) {
    return (
      <div className="mt-1.5 grid grid-cols-2 gap-x-6">
        <ul>
          {q.left.map((l, i) => (
            <li key={i}>{l}</li>
          ))}
        </ul>
        <ul>
          {q.right.map((r, i) => (
            <li key={i}>
              {LETTERS[i] ?? i + 1}. {r}
            </li>
          ))}
        </ul>
      </div>
    );
  }
  if (q.tableHeaders.length) {
    return (
      <table className="mt-1.5 w-full border-collapse text-sm">
        <thead>
          <tr>
            {q.tableHeaders.map((h, i) => (
              <th key={i} className="border px-2 py-1 text-left">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {q.tableRows.map((row, r) => (
            <tr key={r}>
              {row.map((c, i) => (
                <td key={i} className="border px-2 py-1">
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    );
  }
  if (q.items.length) {
    return (
      <ul className="mt-1.5 list-disc pl-5">
        {q.items.map((it, i) => (
          <li key={i}>{it}</li>
        ))}
      </ul>
    );
  }
  return (
    <div aria-hidden className="mt-2 space-y-5">
      {Array.from({ length: Math.min(q.lines, 12) }, (_, i) => (
        <div key={i} className="border-b" />
      ))}
    </div>
  );
}

/**
 * The worksheet as it is handed out. Each question stays on one page when
 * printed (`break-inside-avoid`); with `showKey` the answers follow on their
 * own page, so the sheet can be printed without them.
 */
export function WorksheetDocument({
  worksheet,
  showKey,
  images = [],
}: {
  worksheet: Worksheet;
  showKey: boolean;
  images?: Picture[];
}) {
  let n = 0;
  const answers = worksheet.sections.flatMap((s) => s.questions);
  return (
    <div className="leading-relaxed">
      {worksheet.instructions && <p>{worksheet.instructions}</p>}
      <p className="text-muted-foreground mt-1 text-sm">Total marks: {worksheet.totalMarks}</p>
      {worksheet.sections.map((section, s) => (
        <section key={s} className="mt-8" aria-label={section.heading}>
          <h3 className="text-navy text-lg font-semibold">{section.heading}</h3>
          {section.instructions && (
            <p className="text-muted-foreground text-sm">{section.instructions}</p>
          )}
          <ol className="mt-3 space-y-5">
            {section.questions.map((q, i) => (
              <li key={i} data-ws-block className="flex break-inside-avoid gap-2">
                <span aria-hidden className="shrink-0 font-medium">
                  {++n}.
                </span>
                <div className="min-w-0 flex-1">
                  <p>
                    {q.prompt}
                    {q.marks > 0 && (
                      <span className="text-muted-foreground"> ({marks(q.marks)})</span>
                    )}
                  </p>
                  {images[n - 1] && (
                    // `n` is this question's number by now.
                    <Image
                      unoptimized
                      src={images[n - 1] ?? ""}
                      alt={q.imagePrompt}
                      width={512}
                      height={512}
                      className="mt-2 h-auto max-h-56 w-auto rounded-md border"
                    />
                  )}
                  <AnswerSpace q={q} />
                </div>
              </li>
            ))}
          </ol>
        </section>
      ))}
      {showKey && (
        <section
          aria-label="Answer key"
          className="mt-10 border-t pt-6 print:mt-0 print:break-before-page print:border-0 print:pt-0"
        >
          <h3 className="text-navy text-lg font-semibold">Answer key</h3>
          <ol className="mt-3 space-y-1.5">
            {answers.map((q, i) => (
              <li key={i} className="flex gap-2">
                <span aria-hidden className="shrink-0 font-medium">
                  {i + 1}.
                </span>
                <span>{q.answer || "Answers will vary."}</span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
