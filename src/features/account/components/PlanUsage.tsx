"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PLANS } from "@/lib/plans";
import { useGetUsageQuery, type Usage } from "@/store/generated/api";

const dateOf = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" });

interface Row {
  label: string;
  used: number;
  /** `null` = unlimited. */
  limit: number | null;
  /** Purchased credits, beyond the monthly limit. */
  credits?: number;
}

function rowsFor({ features, assessment }: Usage): Row[] {
  return [
    { label: "Lesson notes", ...features.lesson },
    { label: "Quizzes", ...features.quiz },
    { label: "Worksheets", ...features.worksheet },
    { label: "Slide decks", ...features.slides },
    { label: "Animated videos", ...features.video },
    {
      label: "Scripts marked",
      used: assessment.used,
      limit: assessment.limit,
      credits: assessment.packRemaining,
    },
  ];
}

/**
 * The account page's plan and this month's use of every allowance, from
 * `GET /usage` (API-11). Buying or cancelling a plan joins with billing
 * (API-13); until then this shows the plan and links to the plans page.
 */
export function PlanUsage() {
  const { data, isLoading, isError, refetch } = useGetUsageQuery();
  const usage = data?.data;
  const plan = PLANS.find((p) => p.id === usage?.plan);

  return (
    <section aria-labelledby="account-plan" className="bg-card rounded-xl border p-5 sm:p-6">
      <h2 id="account-plan" className="text-navy text-lg font-semibold">
        Plan and usage
      </h2>
      {isLoading && (
        <Skeleton className="mt-3 h-32 w-full rounded-lg" aria-label="Loading your plan" />
      )}
      {(isError || (!isLoading && !usage)) && (
        <div role="alert" className="mt-1 text-sm">
          <p className="text-muted-foreground">We couldn&apos;t load your plan just now.</p>
          <Button variant="outline" size="sm" className="mt-2" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      )}
      {usage && (
        <>
          <p className="mt-1 text-sm">
            You&apos;re on <strong>{plan?.name ?? usage.plan}</strong>. Monthly allowances reset on{" "}
            {dateOf(usage.features.resetsAt)}
            {usage.assessment.resetsAt !== usage.features.resetsAt &&
              `; marking resets on ${dateOf(usage.assessment.resetsAt)}`}
            .
          </p>
          <ul aria-label="Used this month" className="mt-4 divide-y text-sm">
            {rowsFor(usage).map((row) => (
              <li key={row.label} className="flex flex-wrap justify-between gap-x-4 py-2">
                <span>{row.label}</span>
                <span className="text-muted-foreground">
                  {/* Paid plans aren't counted, so "unlimited" says more than "0 used". */}
                  {row.limit === null ? "Unlimited" : `${row.used} of ${row.limit} used`}
                  {row.credits ? `, plus ${row.credits} purchased` : ""}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
      <Button asChild variant="outline" className="mt-4">
        <Link href="/pricing">Compare plans</Link>
      </Button>
    </section>
  );
}
