"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronRight } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { getCached } from "@/lib/api";
import type { Athlete, Paged } from "@/types";
import { AthleteCard } from "./AthleteCard";

/** Landing: haqiqiy (ommaviy) sportchilar. Hali hech kim bo'lmasa yoki API ishlamasa — bo'lim ko'rsatilmaydi (soxta ma'lumot yo'q). */
export function FeaturedAthletes() {
  const { t } = useApp();
  const [items, setItems] = useState<Athlete[]>([]);
  useEffect(() => {
    let active = true;
    getCached<Paged<Athlete>>("/api/v1/athletes", { limit: 3 }, 60000).then((r) => { if (active) setItems(r.items); }).catch(() => {});
    return () => { active = false; };
  }, []);
  if (!items.length) return null;
  return (
    <section className="border-y border-line bg-surface">
      <div className="container-page py-24">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div><p className="eyebrow">{t("landing.featured")}</p><h2 className="mt-3 max-w-xl text-3xl font-black sm:text-4xl">{t("landing.featuredSub")}</h2></div>
          <Link href="/explore" className="flex items-center gap-1 text-sm font-bold text-lime-500">{t("landing.secondary")}<ChevronRight size={17} /></Link>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{items.map((a) => <AthleteCard key={a.id} athlete={a} />)}</div>
      </div>
    </section>
  );
}
