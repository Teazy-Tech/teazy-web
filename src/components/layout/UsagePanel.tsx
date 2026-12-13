"use client";

import Link from "next/link";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetUsageQuery, type Usage } from "@/store/generated/api";
import { useSession } from "@/store/hooks";

/** The allowances the usage API reports (`GET /usage`, API-11). */
export type UsageFeature = "lesson" | "quiz" | "worksheet" | "slides" | "video" | "assessment";

/** What one use of each feature is called, in the plural, for "7 of 10 lesson notes used". */
const FEATURE_NOUN: Record<UsageFeature, string> = {
  lesson: "lesson notes",
  quiz: "quizzes",
  worksheet: "worksheets",
  slides: "slide decks",
  video: "animated videos",
  assessment: "scripts marked",
};

interface Meter {
  used: number;
  /** `null` = unlimited. */
  limit: number | null;
  remaining: number | null;
  resetsAt: string;
  /** Purchased credits that work beyond the monthly limit, and what they're called. */
  credits?: { count: number; noun: string };
}

function meterFor(usage: Usage, feature: UsageFeature): Meter {
  if (feature === "assessment") {
    const { used, limit, remaining, resetsAt, packRemaining } = usage.assessment;
    return { used, limit, remaining, resetsAt, credits: { count: packRemaining, noun: "marking" } };
  }
  const { resetsAt } = usage.features;
  if (feature === "video") {
    const { used, limit, remaining, credits } = usage.features.video;
    return { used, limit, remaining, resetsAt, credits: { count: credits, noun: "video" } };
  }
  const { used, limit, remaining } = usage.features[feature];
  return { used, limit, remaining, resetsAt };
}

function resetDate(resetsAt: string): string {
  return new Date(resetsAt).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });
}

/**
 * How much of this month's allowance a teacher has used, for one feature. The
 * same panel sits on every tool page (WEB-13). It shows nothing to visitors who
 * aren't signed in, and the server stays the only place limits are enforced:
 * this only displays what `GET /usage` says.
 */
export function UsagePanel({ feature }: { feature: UsageFeature }) {
  const { signedIn } = useSession();
  const { data, isLoading, isError } = useGetUsageQuery(undefined, { skip: !signedIn });

  if (!signedIn) return null;

  const noun = FEATURE_NOUN[feature];

  if (isLoading) {
    return (
      <Skeleton className="mt-6 h-[4.5rem] w-full rounded-xl" aria-label="Loading your allowance" />
    );
  }
  if (isError || !data) {
    return (
      <p className="text-muted-foreground mt-6 text-sm">
        We couldn&apos;t load your {noun} allowance just now. You can still use this page.
      </p>
    );
  }

  const meter = meterFor(data.data, feature);
  const unlimited = meter.limit === null;
  const outOfAllowance = !unlimited && meter.remaining === 0;
  const percent = unlimited || !meter.limit ? 0 : Math.min(100, (meter.used / meter.limit) * 100);
  const credits = meter.credits && meter.credits.count > 0 ? meter.credits : undefined;

  return (
    <section
      aria-label={`Your ${noun} allowance`}
      className="bg-card mt-6 rounded-xl border p-4 sm:p-5 print:hidden"
    >
      <p className="text-sm font-medium">
        {unlimited
          ? `Unlimited ${noun} this month`
          : `${meter.used} of ${meter.limit} ${noun} used this month`}
      </p>
      {!unlimited && (
        <Progress
          value={percent}
          aria-label={`${noun} used this month`}
          aria-valuetext={`${meter.used} of ${meter.limit} used`}
          className="mt-3"
        />
      )}
      <p className="text-muted-foreground mt-3 text-sm">
        {outOfAllowance
          ? credits
            ? "You've used this month's allowance, so purchased credits will be used."
            : "You've used this month's allowance."
          : unlimited
            ? "No monthly limit on your plan."
            : `${meter.remaining} left.`}{" "}
        Resets on {resetDate(meter.resetsAt)}.
        {credits && (
          <>
            {" "}
            You also have {credits.count} purchased {credits.noun}{" "}
            {credits.count === 1 ? "credit" : "credits"}.
          </>
        )}
      </p>
      {outOfAllowance && !credits && (
        <p className="mt-2 text-sm">
          <Link href="/pricing" className="text-primary font-medium underline underline-offset-4">
            See plans
          </Link>{" "}
          for a higher allowance.
        </p>
      )}
    </section>
  );
}
