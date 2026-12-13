import type { Metadata } from "next";
import { Suspense } from "react";
import { FormSkeleton } from "@/components/forms";
import { ToolPage, toolById } from "@/components/layout";
import { ResourceForm } from "@/features/resources";

export const metadata: Metadata = { title: "Presentation slides · Teazy AI" };

export default function SlidesPage() {
  return (
    <ToolPage item={toolById("slides")} usage="slides" connected={false}>
      <Suspense fallback={<FormSkeleton fields={5} />}>
        <ResourceForm kind="slides" />
      </Suspense>
    </ToolPage>
  );
}
