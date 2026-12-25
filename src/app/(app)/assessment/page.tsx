import type { Metadata } from "next";
import { ToolPage, toolById } from "@/components/layout";
import { AssessmentTool } from "@/features/assessment";

export const metadata: Metadata = { title: "Mark a script · Teazy AI" };

export default function AssessmentPage() {
  return (
    <ToolPage item={toolById("assessment")} usage="assessment" connected={false}>
      <AssessmentTool />
    </ToolPage>
  );
}
