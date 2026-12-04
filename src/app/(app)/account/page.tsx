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
      notConnectedText="Saving your profile and managing your plan will work once your account is connected to the new Teazy AI service."
    >
      <Suspense fallback={<FormSkeleton fields={2} />}>
        <AccountHome />
      </Suspense>
    </ToolPage>
  );
}
