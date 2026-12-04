"use client";

import { LogOut } from "lucide-react";
import Link from "next/link";
import { useSignOut } from "@/components/auth";
import { Button } from "@/components/ui/button";
import { ProfileForm } from "./ProfileForm";

/**
 * The account page: profile, plan and usage, sign-out. Plan management
 * (checkout, cancel) joins in WEB-15 and the usage panel in WEB-13, once
 * `GET /subscription` and `GET /usage` are live.
 */
export function AccountHome() {
  const signOut = useSignOut();

  return (
    <div className="flex flex-col gap-6">
      <ProfileForm />

      <section aria-labelledby="account-plan" className="bg-card rounded-xl border p-5 sm:p-6">
        <h2 id="account-plan" className="text-navy text-lg font-semibold">
          Plan and usage
        </h2>
        <p className="text-muted-foreground mt-1 text-sm">
          Your plan, what you&apos;ve used this month and when it resets will show here.
        </p>
        <Button asChild variant="outline" className="mt-4">
          <Link href="/pricing">Compare plans</Link>
        </Button>
      </section>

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
