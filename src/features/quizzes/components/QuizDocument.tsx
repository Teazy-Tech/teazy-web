import type { Quiz } from "@/store/generated/api";

const marks = (n: number) => `${n} ${n === 1 ? "mark" : "marks"}`;

/**
 * The quiz as a teacher would hand it out. With `showKey` the answer key
 * follows, on its own page when printed, so the questions can be printed
 * alone by leaving the key hidden.
 */
export function QuizDocument({ quiz, showKey }: { quiz: Quiz; showKey: boolean }) {
  const { multipleChoice, shortAnswer } = quiz.quiz;
  const guide = quiz.markingGuide;
  return (
    <div className="leading-relaxed">
      {multipleChoice.length > 0 && (
        <section aria-labelledby="quiz-mcq">
          <h3 id="quiz-mcq" className="text-navy mb-3 text-lg font-semibold">
            Section A: Multiple choice
          </h3>
          <ol className="space-y-5">
            {multipleChoice.map((q, i) => (
              <li key={i} className="flex break-inside-avoid gap-2">
                <span aria-hidden className="shrink-0 font-medium">
                  {i + 1}.
                </span>
                <div>
                  <p>{q.question}</p>
                  <ul className="mt-1.5 space-y-0.5">
                    {(["A", "B", "C", "D"] as const).map((letter) => (
                      <li key={letter}>
                        <span className="font-medium">{letter}.</span> {q.options[letter]}
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}
      {shortAnswer.length > 0 && (
        <section aria-labelledby="quiz-short" className="mt-8">
          <h3 id="quiz-short" className="text-navy mb-3 text-lg font-semibold">
            Section B: Short answer
          </h3>
          <ol className="space-y-5">
            {shortAnswer.map((q, i) => (
              <li key={i} className="flex break-inside-avoid gap-2">
                <span aria-hidden className="shrink-0 font-medium">
                  {multipleChoice.length + i + 1}.
                </span>
                <p>{q.question}</p>
              </li>
            ))}
          </ol>
        </section>
      )}
      {showKey && (
        <section
          aria-labelledby="quiz-key"
          className="mt-10 border-t pt-6 print:mt-0 print:break-before-page print:border-0 print:pt-0"
        >
          <h3 id="quiz-key" className="text-navy text-lg font-semibold">
            Answer key
          </h3>
          <p className="text-muted-foreground mt-1 text-sm">Total marks: {guide.totalMarks}</p>
          <ol className="mt-3 space-y-2">
            {guide.multipleChoice.map((item) => (
              <li key={item.number} className="flex gap-2">
                <span aria-hidden className="shrink-0 font-medium">
                  {item.number}.
                </span>
                <span>
                  <strong>{item.answer}</strong>{" "}
                  <span className="text-muted-foreground">({marks(item.marks)})</span>
                </span>
              </li>
            ))}
            {guide.shortAnswer.map((item) => (
              <li key={item.number} className="flex gap-2">
                <span aria-hidden className="shrink-0 font-medium">
                  {item.number}.
                </span>
                <span>
                  {item.modelAnswer}{" "}
                  <span className="text-muted-foreground">({marks(item.marks)})</span>
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
