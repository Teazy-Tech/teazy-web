import type { ReactNode } from "react";
import { parseLessonMarkdown, type Block, type TextRun } from "@/lib/export/lessonDocument";

const Runs = ({ runs }: { runs: TextRun[] }) =>
  runs.map((run, i) => (run.bold ? <strong key={i}>{run.text}</strong> : run.text));

/** Keeps the same bullets and numbering as the PDF and Word files, since they share the parser. */
function group(blocks: Block[]): ReactNode[] {
  const out: ReactNode[] = [];
  for (let i = 0; i < blocks.length; i += 1) {
    const block = blocks[i];
    if (block.type === "bullet" || block.type === "numbered") {
      const items: Extract<Block, { type: "bullet" | "numbered" }>[] = [];
      while (i < blocks.length && blocks[i].type === block.type) {
        items.push(blocks[i] as (typeof items)[number]);
        i += 1;
      }
      i -= 1;
      const List = block.type === "numbered" ? "ol" : "ul";
      out.push(
        // `role="list"` keeps the list for screen readers even though the markers are drawn by hand.
        <List key={i} role="list" className="my-3 space-y-1.5">
          {items.map((item, n) => (
            <li key={n} className="flex gap-2">
              <span aria-hidden className="text-muted-foreground shrink-0">
                {item.type === "numbered" ? item.label : "•"}
              </span>
              <span>
                <Runs runs={item.runs} />
              </span>
            </li>
          ))}
        </List>,
      );
    } else if (block.type === "pagebreak") {
      continue; // Only the PDF and Word file have pages.
    } else if (block.type === "heading") {
      const Tag = block.level === 1 ? "h3" : block.level === 2 ? "h4" : "h5";
      out.push(
        <Tag key={i} className="text-navy mt-6 mb-2 text-lg font-semibold first:mt-0">
          <Runs runs={block.runs} />
        </Tag>,
      );
    } else {
      out.push(
        <p key={i} className="my-3">
          <Runs runs={block.runs} />
        </p>,
      );
    }
  }
  return out;
}

/** A lesson note as readable text, from its Markdown. Headings start at h3 under the page's h1 and the note's h2 title. */
export function LessonDocument({ markdown }: { markdown: string }) {
  return <div className="leading-relaxed">{group(parseLessonMarkdown(markdown))}</div>;
}
