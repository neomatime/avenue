import { DEMO_TODAY } from "@/lib/mock-data/opportunities";

const date = new Intl.DateTimeFormat("en-ZA", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export const formatDate = (iso: string) => date.format(new Date(iso));

export function postedLabel(iso: string) {
  const days = Math.round((Date.parse(DEMO_TODAY) - Date.parse(iso)) / 86_400_000);
  if (days <= 0) return "Posted today";
  if (days === 1) return "Posted 1 day ago";
  if (days < 7) return `Posted ${days} days ago`;
  const weeks = Math.floor(days / 7);
  return `Posted ${weeks} week${weeks > 1 ? "s" : ""} ago`;
}

export const formatSize = (bytes: number) =>
  bytes >= 1_048_576 ? `${(bytes / 1_048_576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
