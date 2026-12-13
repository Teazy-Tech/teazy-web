/**
 * "1 January": the day an allowance resets. Allowances reset at midnight UTC, so the
 * date is shown in UTC; the browser's time zone would show the wrong day near midnight.
 */
export function resetDate(resetsAt: string): string {
  return new Date(resetsAt).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });
}
