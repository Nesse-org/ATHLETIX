"use client";
import Link from "next/link";
import { BadgeCheck, MapPin } from "lucide-react";
import type { Athlete } from "@/types";
import { useApp } from "@/components/providers/AppProviders";
import { initialsOf } from "@/lib/format";

export function AthleteCard({ athlete }: { athlete: Athlete }) {
  const { t } = useApp();
  const location = [athlete.city, athlete.country].filter(Boolean).join(", ");
  const facts = [athlete.age != null ? `${athlete.age} ${t("x.yrs")}` : "", athlete.weightCategory].filter(Boolean).join(" · ");
  return (
    <article className="card group p-5 transition hover:-translate-y-0.5 hover:border-lime-400/50 hover:shadow-glow">
      <div className="flex items-start gap-4">
        <div className="grid size-14 shrink-0 place-items-center bg-lime-400/10 font-bold text-lime-500">{initialsOf(athlete.firstName, athlete.lastName)}</div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="truncate font-bold">{athlete.firstName} {athlete.lastName}</h3>
            {athlete.verified && <BadgeCheck size={16} className="shrink-0 text-lime-500" aria-label="Verified" />}
          </div>
          <p className="truncate text-sm text-muted">@{athlete.username}</p>
        </div>
      </div>
      <div className="mt-5 flex items-center justify-between gap-3 border-y border-line py-3 text-sm">
        <span className="font-semibold">{athlete.sport ?? "—"}</span>
        {location && <span className="flex min-w-0 items-center gap-1 text-muted"><MapPin size={14} className="shrink-0" /><span className="truncate">{location}</span></span>}
      </div>
      <div className="mt-4 flex items-center justify-between gap-3 text-xs text-muted">
        <span>{facts || "\u00A0"}</span>
        {athlete.experienceLevel && <span>{t(`x.level.${athlete.experienceLevel}`)}</span>}
      </div>
      <Link href={`/athletes/${athlete.username}`} className="btn-secondary mt-5 w-full">{t("common.view")}</Link>
    </article>
  );
}

export function AthleteCardSkeleton() {
  return <div className="card h-[218px] animate-pulse p-5" aria-hidden><div className="flex gap-4"><div className="size-14 bg-line" /><div className="flex-1 space-y-2 pt-1"><div className="h-4 w-2/3 bg-line" /><div className="h-3 w-1/3 bg-line" /></div></div></div>;
}
