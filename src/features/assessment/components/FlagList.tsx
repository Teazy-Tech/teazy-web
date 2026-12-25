import { TriangleAlert } from "lucide-react";
import type { AssessmentFlag } from "@/store/generated/api";
import { FLAG_LABEL, flagWhere } from "../assessment.status";

/**
 * Things the marker wants a teacher to look at, each with where it is, the
 * words it is about and why. The kind is written out, so colour is never the
 * only thing that tells a flag from the text around it.
 */
export function FlagList({
  flags,
  title = "Please check",
}: {
  flags: readonly AssessmentFlag[];
  title?: string;
}) {
  if (flags.length === 0) return null;
  return (
    <section
      aria-label={title}
      className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950 dark:border-amber-700 dark:bg-amber-950/30 dark:text-amber-100"
    >
      <h3 className="flex items-center gap-2 font-medium">
        <TriangleAlert aria-hidden className="size-4" />
        {title} ({flags.length})
      </h3>
      <ul className="mt-3 space-y-3 text-sm">
        {flags.map((flag) => (
          <li key={flag.id}>
            <p>
              <span className="font-medium">{FLAG_LABEL[flag.kind]}</span> · {flagWhere(flag)}
            </p>
            <p>{flag.reason}</p>
            {flag.excerpt && (
              <blockquote className="mt-1 border-l-2 border-amber-400 pl-3 italic">
                &ldquo;{flag.excerpt}&rdquo;
              </blockquote>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
