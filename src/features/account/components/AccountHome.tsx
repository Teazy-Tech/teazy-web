"use client";

import { LogOut } from "lucide-react";
import { useSignOut } from "@/components/auth";
import { Button } from "@/components/ui/button";
import { PlanUsage } from "./PlanUsage";
import { ProfileForm } from "./ProfileForm";

/**
 * The account page: profile, plan and usage, sign-out. Buying and cancelling
 * a plan join with billing (WEB-15, once API-13 is live).
 */
export function AccountHome() {
  const signOut = useSignOut();

  return (
    <div className="flex flex-col gap-6">
      <ProfileForm />

      <PlanUsage />

      <section aria-labelledby="account-session" className="bg-card rounded-xl border p-5 sm:p-6">
        <h2 id="account-session" className="text-navy text-lg font-semibold">
          Sign out
        </h2>
        <p className="text-muted-foreground mt-1 text-sm">Sign out of Teazy AI on this device.</p>
        <Button type="button" variant="outline" className="mt-4" onClick={() => void signOut()}>
          <LogOut aria-hidden />
          Sign out
        </Button>
      </section>
    </div>
  );
}
