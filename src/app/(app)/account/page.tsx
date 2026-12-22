import type { Metadata } from "next";
import { Suspense } from "react";
import { FormSkeleton } from "@/components/forms";
import { personalById, ToolPage } from "@/components/layout";
import { AccountHome } from "@/features/account";

export const metadata: Metadata = { title: "Account · Teazy AI" };

export default function AccountPage() {
  return (
    <ToolPage
      item={personalById("account")}
      connected={false}
      notConnectedText="Your profile and usage are live. Buying, changing or cancelling a plan will work once billing is connected."
    >
      <Suspense fallback={<FormSkeleton fields={2} />}>
        <AccountHome />
      </Suspense>
    </ToolPage>
  );
}
