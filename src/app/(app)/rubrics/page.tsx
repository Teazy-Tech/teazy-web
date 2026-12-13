import type { Metadata } from "next";
import { ToolPage, toolById } from "@/components/layout";
import { ResourceTool } from "@/features/resources";

export const metadata: Metadata = { title: "Rubric generator · Teazy AI" };

export default function RubricsPage() {
  return (
    <ToolPage item={toolById("rubrics")}>
      <ResourceTool kind="rubric" />
    </ToolPage>
  );
}
