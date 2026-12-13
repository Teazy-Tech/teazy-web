"use client";

import { Eye, EyeOff, ImagePlus, Loader2, Presentation } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { OutputToolbar } from "@/components/layout";
import { Button } from "@/components/ui/button";
import {
  downloadLessonPdf,
  downloadLessonWord,
  downloadSlidesPptx,
  toPlainText,
} from "@/lib/export";
import type { Resource, Rubric, SlideDeck, Worksheet } from "@/store/generated/api";
import { useResourcePictures } from "../hooks/useResourcePictures";
import { useResourceSave } from "../hooks/useResourceSave";
import { cleaned, type Content } from "../resources.edit";
import { resourceToMarkdown } from "../resources.markdown";
import { pictureSlots } from "../resources.pictures";
import { resourceSubtitle } from "../resources.request";
import { RubricDocument } from "./RubricDocument";
import { RubricEditor } from "./RubricEditor";
import { SlidesDocument } from "./SlidesDocument";
import { SlidesEditor } from "./SlidesEditor";
import { WorksheetDocument } from "./WorksheetDocument";
import { WorksheetEditor } from "./WorksheetEditor";

const EXTRA_LABEL = { worksheet: "answer key", slides: "speaker notes" } as const;

/**
 * A saved worksheet, slide deck or rubric with the shared toolbar (Copy · Edit
 * · PDF · Word · Print · Saved). Edit changes the words in place and saves the
 * whole resource a moment after the teacher stops typing. Worksheets can show
 * their answer key and slides their speaker notes; whatever is on screen is
 * what prints and downloads. Worksheets and slides can add pictures, and slides
 * download as PowerPoint with them. Mount with `key={resource.id}`.
 */
export function ResourceOutput({ resource }: { resource: Resource }) {
  if (!resource.content) return null;
  return <Loaded resource={resource} initial={resource.content} />;
}

function Loaded({ resource, initial }: { resource: Resource; initial: Content }) {
  const [draft, setDraft] = useState<Content>(initial);
  const [editing, setEditing] = useState(false);
  const [extra, setExtra] = useState(false);
  const save = useResourceSave(resource.id);
  const pictures = useResourcePictures(resource);
  const kind = resource.kind;
  const slots = pictureSlots(kind, draft);
  const wanted = slots.some(Boolean);
  const images = pictures.images.length === slots.length ? pictures.images : [];
  const label = kind === "worksheet" || kind === "slides" ? EXTRA_LABEL[kind] : null;
  const Icon = extra ? EyeOff : Eye;
  const subtitle = resourceSubtitle(resource);
  const exportable = () => ({
    title: resource.title,
    subtitle,
    markdown: resourceToMarkdown({ ...resource, content: cleaned(kind, draft) }, { extra }),
  });
  const change = (next: Content) => {
    setDraft(next);
    save.queue(cleaned(kind, next));
  };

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
          getText={() => toPlainText(exportable().markdown)}
          editing={editing}
          onEditChange={(next) => {
            setEditing(next);
            if (!next) {
              setDraft(cleaned(kind, draft));
              void save.flush();
            }
          }}
          onDownloadPdf={() => downloadLessonPdf(exportable())}
          onDownloadWord={() => downloadLessonWord(exportable())}
          saveStatus={save.status}
          onRetrySave={save.retry}
        />
        {kind === "slides" && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={async () => {
              try {
                const deck = cleaned(kind, draft) as SlideDeck;
                await downloadSlidesPptx({
                  title: resource.title,
                  subtitle: deck.subtitle,
                  slides: deck.slides.map((s, i) => ({ ...s, image: images[i] })),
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
        {wanted && !editing && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={pictures.status === "working"}
            onClick={() => void pictures.run(cleaned(kind, draft))}
          >
            {pictures.status === "working" ? (
              <Loader2 className="animate-spin" aria-hidden />
            ) : (
              <ImagePlus aria-hidden />
            )}
            {pictures.status === "working"
              ? "Making pictures…"
              : pictures.status === "error"
                ? "Try the missing pictures again"
                : images.some(Boolean)
                  ? "Redo missing pictures"
                  : "Add pictures"}
          </Button>
        )}
        {label && !editing && (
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
      {pictures.status === "error" && pictures.error && (
        <p role="alert" className="text-destructive mt-2 text-sm print:hidden">
          {pictures.error}
        </p>
      )}
      <div className="mt-5">
        {editing ? (
          <>
            {kind === "worksheet" && (
              <WorksheetEditor worksheet={draft as Worksheet} onChange={change} />
            )}
            {kind === "slides" && <SlidesEditor deck={draft as SlideDeck} onChange={change} />}
            {kind === "rubric" && <RubricEditor rubric={draft as Rubric} onChange={change} />}
          </>
        ) : (
          <>
            {kind === "worksheet" && (
              <WorksheetDocument worksheet={draft as Worksheet} showKey={extra} images={images} />
            )}
            {kind === "slides" && (
              <SlidesDocument deck={draft as SlideDeck} showNotes={extra} images={images} />
            )}
            {kind === "rubric" && <RubricDocument rubric={draft as Rubric} />}
          </>
        )}
      </div>
    </section>
  );
}
