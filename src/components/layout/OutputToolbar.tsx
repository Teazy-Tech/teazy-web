"use client";

import {
  Check,
  Copy,
  FileDown,
  FileText,
  Loader2,
  Pencil,
  Printer,
  RotateCcw,
  TriangleAlert,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { SaveStatus } from "@/lib/autosave/useAutosave";

/** Where the teacher's latest edits are: drives the "Saved" status. */
export type { SaveStatus } from "@/lib/autosave/useAutosave";

export interface OutputToolbarProps {
  /** Names the group for screen readers, e.g. "Lesson actions". */
  label: string;
  /** Plain text put on the clipboard by Copy. Omit to hide Copy. */
  getText?: () => string;
  /** Whether the output is being edited. Edit shows only when `onEditChange` is given. */
  editing?: boolean;
  onEditChange?: (editing: boolean) => void;
  /** Builds and downloads the PDF. Load export libraries inside it with `import()`. */
  onDownloadPdf?: () => Promise<void>;
  /** Builds and downloads the Word file. Load export libraries inside it with `import()`. */
  onDownloadWord?: () => Promise<void>;
  /** Defaults to the browser's print dialog. Pass `null` to hide Print. */
  onPrint?: (() => void) | null;
  /** Shows the save status of the teacher's edits. Omit when the output isn't saved. */
  saveStatus?: SaveStatus;
  /** Offered as "Try again" when saving failed. */
  onRetrySave?: () => void;
  className?: string;
}

type Download = "pdf" | "word";

const DOWNLOAD_ERROR: Record<Download, string> = {
  pdf: "Couldn't create the PDF. Please try again.",
  word: "Couldn't create the Word file. Please try again.",
};

/**
 * The same actions under every generated output (lessons, quizzes,
 * worksheets, slides, rubrics): Copy · Edit · PDF · Word · Print · Saved.
 *
 * Each action shows only when the page passes its handler. Downloads are
 * disabled while one runs, so a second tap can't start a second file, and
 * failures show a plain message, never the raw error (F-22).
 */
export function OutputToolbar({
  label,
  getText,
  editing = false,
  onEditChange,
  onDownloadPdf,
  onDownloadWord,
  onPrint = () => window.print(),
  saveStatus,
  onRetrySave,
  className,
}: OutputToolbarProps) {
  const [busy, setBusy] = useState<Download | null>(null);

  async function copy() {
    if (!getText) return;
    try {
      await navigator.clipboard.writeText(getText());
      toast.success("Copied to the clipboard.");
    } catch {
      toast.error("Couldn't copy. Select the text and copy it instead.");
    }
  }

  async function download(kind: Download, run: () => Promise<void>) {
    if (busy) return;
    setBusy(kind);
    try {
      await run();
    } catch {
      toast.error(DOWNLOAD_ERROR[kind]);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div
      role="group"
      aria-label={label}
      className={cn("flex flex-wrap items-center gap-2 print:hidden", className)}
    >
      {getText && (
        <Button type="button" variant="outline" size="sm" onClick={copy}>
          <Copy aria-hidden />
          Copy
        </Button>
      )}
      {onEditChange && (
        <Button
          type="button"
          variant={editing ? "secondary" : "outline"}
          size="sm"
          aria-pressed={editing}
          onClick={() => onEditChange(!editing)}
        >
          <Pencil aria-hidden />
          {editing ? "Done editing" : "Edit"}
        </Button>
      )}
      {onDownloadPdf && (
        <DownloadButton
          busy={busy === "pdf"}
          disabled={busy !== null}
          icon={<FileDown aria-hidden />}
          onClick={() => download("pdf", onDownloadPdf)}
        >
          PDF
        </DownloadButton>
      )}
      {onDownloadWord && (
        <DownloadButton
          busy={busy === "word"}
          disabled={busy !== null}
          icon={<FileText aria-hidden />}
          onClick={() => download("word", onDownloadWord)}
        >
          Word
        </DownloadButton>
      )}
      {onPrint && (
        <Button type="button" variant="outline" size="sm" onClick={onPrint}>
          <Printer aria-hidden />
          Print
        </Button>
      )}
      {saveStatus && <SaveIndicator status={saveStatus} onRetry={onRetrySave} />}
    </div>
  );
}

function DownloadButton({
  busy,
  disabled,
  icon,
  onClick,
  children,
}: {
  busy: boolean;
  disabled: boolean;
  icon: ReactNode;
  onClick: () => void;
  children: string;
}) {
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={disabled}
      aria-busy={busy || undefined}
      onClick={onClick}
    >
      {busy ? <Loader2 className="animate-spin" aria-hidden /> : icon}
      {busy ? `Preparing ${children}…` : children}
    </Button>
  );
}

function SaveIndicator({ status, onRetry }: { status: SaveStatus; onRetry?: () => void }) {
  return (
    <span className="ml-auto flex items-center gap-2 text-sm">
      <span role="status" className="text-muted-foreground flex items-center gap-1.5">
        {status === "saving" && (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden />
            Saving…
          </>
        )}
        {status === "saved" && (
          <>
            <Check className="size-4 text-emerald-600" aria-hidden />
            Saved
          </>
        )}
        {status === "error" && (
          <>
            <TriangleAlert className="text-destructive size-4" aria-hidden />
            <span className="text-destructive">Not saved</span>
          </>
        )}
      </span>
      {status === "error" && onRetry && (
        <Button type="button" variant="ghost" size="sm" onClick={onRetry}>
          <RotateCcw aria-hidden />
          Try again
        </Button>
      )}
    </span>
  );
}
