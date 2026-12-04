import { FolderOpen } from "lucide-react";
import Link from "next/link";
import { CREATE_TOOLS, ASSESS_TOOLS } from "@/components/layout";

/**
 * My Workspace before `GET /workspace` (API-10) is live: an empty state that
 * points to the tools. The mixed, searchable, paginated list replaces it in WEB-12.
 */
export function WorkspaceHome() {
  const tools = [...CREATE_TOOLS, ASSESS_TOOLS[0]];
  return (
    <section
      aria-labelledby="workspace-empty"
      className="bg-card flex flex-col items-center rounded-xl border border-dashed px-6 py-12 text-center"
    >
      <FolderOpen className="text-muted-foreground size-10" aria-hidden />
      <h2 id="workspace-empty" className="text-navy mt-4 text-lg font-semibold">
        Nothing saved here yet
      </h2>
      <p className="text-muted-foreground mt-1 max-w-md text-sm">
        Lesson notes, quizzes, worksheets, slides, rubrics, videos, simplified texts and marked
        scripts you create are saved here automatically.
      </p>
      <ul
        className="mt-6 flex max-w-xl flex-wrap justify-center gap-2"
        aria-label="Create something"
      >
        {tools.map((tool) => (
          <li key={tool.id}>
            <Link
              href={tool.href}
              className="hover:border-primary/50 hover:text-primary inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm"
            >
              <tool.icon className="size-4" aria-hidden />
              {tool.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
