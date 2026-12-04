import type { Metadata } from "next";
import { Suspense } from "react";
import { FormSkeleton } from "@/components/forms";
import { ToolPage, toolById } from "@/components/layout";
import { ResourceForm } from "@/features/resources";

export const metadata: Metadata = { title: "Rubric generator · Teazy AI" };

export default function RubricsPage() {
  return (
    <ToolPage item={toolById("rubrics")} connected={false}>
      <Suspense fallback={<FormSkeleton fields={5} />}>
        <ResourceForm kind="rubric" />
      </Suspense>
    </ToolPage>
  );
}
