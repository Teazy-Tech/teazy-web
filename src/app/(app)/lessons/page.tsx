import type { Metadata } from "next";
import { ToolPage, toolById } from "@/components/layout";
import { LessonTool } from "@/features/lessons";

export const metadata: Metadata = { title: "Lesson notes · Teazy AI" };

export default function LessonsPage() {
  return (
    <ToolPage item={toolById("lessons")} usage="lesson">
      <LessonTool />
    </ToolPage>
  );
}
