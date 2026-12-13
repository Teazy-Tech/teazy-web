"use client";

import { Eye, EyeOff, Presentation } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { OutputToolbar } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { downloadLessonPdf, downloadLessonWord, downloadSlidesPptx } from "@/lib/export";
import type { Resource, Rubric, SlideDeck, Worksheet } from "@/store/generated/api";
import { resourceToMarkdown } from "../resources.markdown";
import { resourceSubtitle } from "../resources.request";
import { RubricDocument } from "./RubricDocument";
import { SlidesDocument } from "./SlidesDocument";
import { WorksheetDocument } from "./WorksheetDocument";

const EXTRA_LABEL = { worksheet: "answer key", slides: "speaker notes" } as const;

/**
 * A saved worksheet, slide deck or rubric with the shared toolbar (Copy · PDF
 * · Word · Print). Worksheets can show their answer key and slides their
 * speaker notes; whatever is on screen is what prints and downloads. Slides
 * also download as PowerPoint.
 */
export function ResourceOutput({ resource }: { resource: Resource }) {
  const [extra, setExtra] = useState(false);
  const label =
    resource.kind === "worksheet" || resource.kind === "slides" ? EXTRA_LABEL[resource.kind] : null;
  const Icon = extra ? EyeOff : Eye;
  const subtitle = resourceSubtitle(resource);
  const exportable = () => ({
    title: resource.title,
    subtitle,
    markdown: resourceToMarkdown(resource, { extra }),
  });
  const deck = resource.kind === "slides" ? (resource.content as SlideDeck) : null;

  return (
    <section
      aria-labelledby="resource-title"
      className="bg-card rounded-xl border p-5 sm:p-6 print:border-0 print:p-0"
    >
      <h2 id="resource-title" className="text-navy text-xl font-bold">
        {resource.title}
      </h2>
      {subtitle && <p className="text-muted-foreground mt-1 text-sm">{subtitle}</p>}
      <div className="mt-3 flex flex-wrap items-center gap-2 print:hidden">
        <OutputToolbar
          label="Actions"
          getText={() => exportable().markdown}
          onDownloadPdf={() => downloadLessonPdf(exportable())}
          onDownloadWord={() => downloadLessonWord(exportable())}
        />
        {deck && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={async () => {
              try {
                await downloadSlidesPptx({
                  title: resource.title,
                  subtitle: deck.subtitle,
                  slides: deck.slides,
                });
              } catch {
                toast.error("Couldn't create the PowerPoint file. Please try again.");
              }
            }}
          >
            <Presentation aria-hidden />
            PowerPoint
          </Button>
        )}
        {label && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-pressed={extra}
            onClick={() => setExtra((on) => !on)}
          >
            <Icon aria-hidden />
            {extra ? `Hide ${label}` : `Show ${label}`}
          </Button>
        )}
      </div>
      <div className="mt-5">
        {resource.kind === "worksheet" && (
          <WorksheetDocument worksheet={resource.content as Worksheet} showKey={extra} />
        )}
        {resource.kind === "slides" && (
          <SlidesDocument deck={resource.content as SlideDeck} showNotes={extra} />
        )}
        {resource.kind === "rubric" && <RubricDocument rubric={resource.content as Rubric} />}
      </div>
    </section>
  );
}
