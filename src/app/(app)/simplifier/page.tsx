import type { Metadata } from "next";
import { Suspense } from "react";
import { FormSkeleton } from "@/components/forms";
import { ToolPage, toolById } from "@/components/layout";
import { SimplifierForm } from "@/features/simplifier";

export const metadata: Metadata = { title: "Content simplifier · Teazy AI" };

export default function SimplifierPage() {
  return (
    <ToolPage item={toolById("simplifier")} connected={false}>
      <Suspense fallback={<FormSkeleton fields={3} />}>
        <SimplifierForm />
      </Suspense>
    </ToolPage>
  );
}
