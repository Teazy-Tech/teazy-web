"use client";

import { Trash2 } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { apiErrorMessage } from "@/store/apiError";
import { useDeleteWorkspaceItemMutation, type WorkspaceItem } from "@/store/generated/api";
import { kindInfo } from "../workspace.kinds";

const created = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

/**
 * One saved item: its kind, title (a link when it can be opened), what it's
 * for and when it was made, and a Delete button that asks first. The icon
 * button names the item, so a screen reader hears "Delete Photosynthesis quiz".
 */
export function WorkspaceItemRow({ item }: { item: WorkspaceItem }) {
  const [remove, { isLoading }] = useDeleteWorkspaceItemMutation();
  const info = kindInfo(item.kind);
  const Icon = info.icon;
  const href = info.href?.(item.id);
  const about = [item.subject, item.classLevel, item.curriculum].filter(Boolean).join(" · ");

  async function confirmDelete() {
    try {
      await remove({ kind: item.kind, id: item.id }).unwrap();
      toast.success("Deleted.");
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  }

  return (
    <li className="bg-card flex items-center gap-3 rounded-xl border p-3 sm:p-4">
      <span className="bg-primary/10 text-primary grid size-10 shrink-0 place-items-center rounded-lg">
        <Icon className="size-5" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        {href ? (
          <Link href={href} className="text-navy block truncate font-medium hover:underline">
            {item.title}
          </Link>
        ) : (
          <p className="text-navy truncate font-medium">{item.title}</p>
        )}
        <p className="text-muted-foreground truncate text-sm">
          <span className="capitalize">{info.singular}</span>
          {about && ` · ${about}`}
          {` · ${created(item.createdAt)}`}
        </p>
        {!href && <p className="text-muted-foreground text-xs">Can&apos;t be opened here yet.</p>}
      </div>
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled={isLoading}
            aria-label={`Delete ${item.title}`}
          >
            <Trash2 aria-hidden />
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this {info.singular}?</AlertDialogTitle>
            <AlertDialogDescription>
              &ldquo;{item.title}&rdquo; will be removed from your workspace. This can&apos;t be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction onClick={() => void confirmDelete()}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </li>
  );
}
