import { Info } from "lucide-react";
import { Suspense, type ReactNode } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { cn } from "@/lib/utils";
import type { NavItem } from "./nav";
import { UsagePanel, type UsageFeature } from "./UsagePanel";

/** Shown by a tool's Generate button until its API endpoint is live. */
export const TOOL_NOT_CONNECTED_MESSAGE =
  "This tool isn't connected yet, so nothing was generated or used from your allowance. Please check back soon.";

/**
 * The frame of every tool and personal page: the heading and description from
 * `nav.ts` (one wording everywhere), an optional notice, then the page content.
 *
 * `usage` adds the monthly allowance panel for that feature (WEB-13).
 *
 * `connected={false}` explains up front that the page works but can't create
 * anything yet, so a teacher never mistakes it for a broken tool.
 */
export function ToolPage({
  item,
  connected = true,
  notConnectedText = "You can fill in the form, but this tool can't create anything until it's connected to the new Teazy AI service.",
  width = "narrow",
  usage,
  children,
}: {
  item: NavItem;
  connected?: boolean;
  notConnectedText?: string;
  width?: "narrow" | "wide";
  usage?: UsageFeature;
  children: ReactNode;
}) {
  const Icon = item.icon;
  return (
    <div className={cn("mx-auto w-full", width === "narrow" ? "max-w-3xl" : "max-w-5xl")}>
      <header className="flex items-start gap-3 print:hidden">
        <span className="bg-primary/10 text-primary mt-1 grid size-10 shrink-0 place-items-center rounded-lg">
          <Icon className="size-5" aria-hidden />
        </span>
        <div>
          <h1 className="text-navy text-2xl font-bold sm:text-3xl">{item.label}</h1>
          <p className="text-muted-foreground mt-1">{item.description}</p>
        </div>
      </header>
      {usage && (
        // The panel reads the clock through the usage query; Suspense keeps that out of the static page.
        <Suspense>
          <UsagePanel feature={usage} />
        </Suspense>
      )}
      {!connected && (
        <Alert className="mt-6">
          <Info aria-hidden />
          <AlertTitle>Coming soon</AlertTitle>
          <AlertDescription>{notConnectedText}</AlertDescription>
        </Alert>
      )}
      <div className="mt-8">{children}</div>
    </div>
  );
}
