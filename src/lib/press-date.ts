/** "5 Nov 2026" in IST, for press listings on /team and /press. */
export function formatPressDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}
