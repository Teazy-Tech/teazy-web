import type { Metadata } from "next";
import { personalById, ToolPage } from "@/components/layout";
import { WorkspaceHome } from "@/features/workspace";

export const metadata: Metadata = { title: "My Workspace · Teazy AI" };

export default function WorkspacePage() {
  return (
    <ToolPage item={personalById("workspace")} width="wide">
      <WorkspaceHome />
    </ToolPage>
  );
}
