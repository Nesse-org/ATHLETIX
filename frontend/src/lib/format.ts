import type { Locale, Medal } from "@/types";

const tags: Record<Locale, string> = { uz: "uz-UZ", ru: "ru-RU", en: "en-US" };

export function fmtDate(iso: string | undefined, locale: Locale) {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString(tags[locale], { year: "numeric", month: "short", day: "numeric" });
}

export const initialsOf = (first?: string, last?: string) => `${first?.[0] ?? ""}${last?.[0] ?? ""}`.toUpperCase() || "•";

export const medalStyle: Record<Medal, string> = {
  gold: "bg-amber-500/10 text-amber-500",
  silver: "bg-zinc-400/10 text-zinc-400",
  bronze: "bg-orange-700/10 text-orange-600",
  none: "bg-lime-400/10 text-lime-500",
};

export const placeText = (c?: { city?: string; country?: string; address?: string }) =>
  [c?.address, c?.city, c?.country].filter(Boolean).join(", ");
