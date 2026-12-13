import type { Metadata } from "next";
import { Suspense } from "react";
import { FormSkeleton } from "@/components/forms";
import { ToolPage, toolById } from "@/components/layout";
import { VideoForm } from "@/features/videos";

export const metadata: Metadata = { title: "Animated videos · Teazy AI" };

export default function VideosPage() {
  return (
    <ToolPage item={toolById("videos")} usage="video" connected={false}>
      <Suspense fallback={<FormSkeleton fields={3} />}>
        <VideoForm />
      </Suspense>
    </ToolPage>
  );
}
