import type { Metadata } from "next";
import { personalById, ToolPage } from "@/components/layout";
import { WorkspaceHome } from "@/features/workspace";

export const metadata: Metadata = { title: "My Workspace · Teazy AI" };

export default function WorkspacePage() {
  return (
    <ToolPage
      item={personalById("workspace")}
      connected={false}
      notConnectedText="Your saved work will be listed here once My Workspace is connected to the new Teazy AI service."
      width="wide"
    >
      <WorkspaceHome />
    </ToolPage>
  );
}
