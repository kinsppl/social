/** Joins class names, skipping empty ones. The same helper as in Kinsmusic. */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/** "now", "5 min ago", "3 hr ago", "yesterday", "6 days ago", "Nov 2" */
export function ago(t: number): string {
  const min = Math.floor((Date.now() - t) / 60_000);
  if (min < 1) return "now";
  if (min < 60) return `${min} min ago`;
  if (min < 1440) return `${Math.floor(min / 60)} hr ago`;
  if (min < 2880) return "yesterday";
  if (min < 20_160) return `${Math.floor(min / 1440)} days ago`;
  return new Date(t).toLocaleDateString("en-CA", { month: "short", day: "numeric" });
}

export const day = (t: number) => new Date(t).toLocaleDateString("en-CA", { weekday: "short", month: "short", day: "numeric" });
export const hour = (t: number) => new Date(t).toLocaleTimeString("en-CA", { hour: "numeric", minute: "2-digit" });
