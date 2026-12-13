import type { Metadata } from "next";
import { ToolPage, toolById } from "@/components/layout";
import { ResourceTool } from "@/features/resources";

export const metadata: Metadata = { title: "Presentation slides · Teazy AI" };

export default function SlidesPage() {
  return (
    <ToolPage item={toolById("slides")} usage="slides">
      <ResourceTool kind="slides" />
    </ToolPage>
  );
}
