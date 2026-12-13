import type { Metadata } from "next";
import { ToolPage, toolById } from "@/components/layout";
import { QuizTool } from "@/features/quizzes";

export const metadata: Metadata = { title: "Quiz generator · Teazy AI" };

export default function QuizzesPage() {
  return (
    <ToolPage item={toolById("quizzes")} usage="quiz">
      <QuizTool />
    </ToolPage>
  );
}
