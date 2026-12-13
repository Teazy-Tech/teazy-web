import type { Metadata } from "next";
import { ToolPage, toolById } from "@/components/layout";
import { ResourceTool } from "@/features/resources";

export const metadata: Metadata = { title: "Worksheet designer · Teazy AI" };

export default function WorksheetsPage() {
  return (
    <ToolPage item={toolById("worksheets")} usage="worksheet">
      <ResourceTool kind="worksheet" />
    </ToolPage>
  );
}
