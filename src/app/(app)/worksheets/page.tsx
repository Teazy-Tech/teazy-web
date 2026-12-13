import type { Metadata } from "next";
import { Suspense } from "react";
import { FormSkeleton } from "@/components/forms";
import { ToolPage, toolById } from "@/components/layout";
import { ResourceForm } from "@/features/resources";

export const metadata: Metadata = { title: "Worksheet designer · Teazy AI" };

export default function WorksheetsPage() {
  return (
    <ToolPage item={toolById("worksheets")} usage="worksheet" connected={false}>
      <Suspense fallback={<FormSkeleton fields={5} />}>
        <ResourceForm kind="worksheet" />
      </Suspense>
    </ToolPage>
  );
}
