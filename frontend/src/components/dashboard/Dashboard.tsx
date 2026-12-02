"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, Award, CalendarDays, Medal, Trophy, Users } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { useUser } from "@/components/providers/UserContext";
import { AthleteCard } from "@/components/athletes/AthleteCard";
import { getCached } from "@/lib/api";
import { fmtDate, medalStyle, placeText } from "@/lib/format";
import type { Achievement, Athlete, Competition, MyProfile, Paged } from "@/types";

interface Data { profile: MyProfile | null; registrations: number; achievements: Achievement[]; competitions: Competition[]; athletes: Athlete[] }
const COMPLETENESS_FIELDS: (keyof MyProfile)[] = ["sport", "birthDate", "country", "city", "weightCategory", "heightCm", "experienceLevel", "bio"];

export function Dashboard() {
  const { t, locale } = useApp();
  const { user } = useUser();
  const [data, setData] = useState<Data | null>(null);

  useEffect(() => {
    let active = true;
    // Bitta effekt, parallel so'rovlar, bitta setState (ortiqcha re-render yo'q). Xato bo'lgan qism bo'sh qoladi.
    Promise.allSettled([
      getCached<{ profile: MyProfile | null; counts: { registrations: number } }>("/api/v1/users/me/profile"),
      getCached<{ items: Achievement[] }>("/api/v1/achievements/me"),
      getCached<Paged<Competition>>("/api/v1/competitions", { limit: 3 }),
      getCached<Paged<Athlete>>("/api/v1/athletes", { limit: 3 }),
    ]).then(([p, a, c, at]) => {
      if (!active) return;
      setData({
        profile: p.status === "fulfilled" ? p.value.profile : null,
        registrations: p.status === "fulfilled" ? p.value.counts.registrations : 0,
        achievements: a.status === "fulfilled" ? a.value.items : [],
        competitions: c.status === "fulfilled" ? c.value.items : [],
        athletes: at.status === "fulfilled" ? at.value.items.filter((x) => x.username !== user.username).slice(0, 2) : [],
      });
    });
    return () => { active = false; };
  }, [user.username]);

  const isAthlete = user.role === "athlete";
  const filled = data?.profile ? COMPLETENESS_FIELDS.filter((k) => data.profile?.[k] !== undefined && data.profile?.[k] !== "").length : 0;
  const percent = Math.round((filled / COMPLETENESS_FIELDS.length) * 100);
  const podiums = data ? data.achievements.filter((a) => a.medal !== "none").length : 0;
  const stats = [
    [Users, user.followersCount ?? 0, t("dashboard.followers")],
    [Award, data?.achievements.length ?? 0, t("dashboard.achievements")],
    [Medal, podiums, t("x.podiums")],
    [CalendarDays, data?.registrations ?? 0, t("x.myCompetitions")],
  ] as const;

  return (
    <div className="mx-auto max-w-7xl">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">{t("nav.dashboard")}</p>
          <h1 className="mt-2 text-3xl font-black sm:text-4xl">{t("dashboard.hello")}, {user.firstName}</h1>
          <p className="mt-2 text-muted">{t("dashboard.subtitle")}</p>
        </div>
        <Link href="/profile" className="btn-secondary">{t("nav.profile")}<ArrowUpRight size={17} /></Link>
      </div>

      {isAthlete && data && percent < 100 && (
        <section className="card mt-8 grid gap-6 p-5 sm:p-6 lg:grid-cols-[1fr_280px] lg:items-center">
          <div>
            <div className="flex justify-between text-sm"><b>{t("dashboard.complete")}</b><b className="text-lime-500">{percent}%</b></div>
            <div className="mt-3 h-2 bg-canvas" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}><div className="h-full bg-lime-400" style={{ width: `${percent}%` }} /></div>
            <p className="mt-3 text-sm text-muted">{t("x.completeHint")}</p>
          </div>
          <Link href="/profile?edit=true" className="btn-primary">{t("dashboard.finish")}</Link>
        </section>
      )}

      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(([Icon, value, label]) => (
          <article className="card p-5" key={label}>
            <span className="grid size-10 place-items-center bg-lime-400/10 text-lime-500"><Icon size={20} /></span>
            <b className="mt-5 block text-3xl">{data ? value : "–"}</b>
            <span className="text-sm text-muted">{label}</span>
          </article>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.35fr_.65fr]">
        <div className="space-y-6">
          <section className="card p-5 sm:p-6">
            <div className="flex items-center justify-between"><h2 className="text-lg font-bold">{t("dashboard.recentAchievements")}</h2><Link href="/achievements" className="text-sm font-bold text-lime-500">{t("common.view")}</Link></div>
            {data && !data.achievements.length ? (
              <p className="mt-4 text-sm text-muted">{t("x.noAchievements")} <Link href="/achievements" className="font-bold text-lime-500">{t("achievements.add")}</Link></p>
            ) : (
              <div className="mt-4 divide-y divide-line">
                {(data?.achievements ?? []).slice(0, 3).map((a) => (
                  <div className="flex items-center gap-3 py-4" key={a.id}>
                    <span className={`grid size-9 shrink-0 place-items-center ${medalStyle[a.medal]}`}><Medal size={18} /></span>
                    <div className="min-w-0 flex-1"><b className="block truncate text-sm">{a.competitionName}</b><span className="text-xs text-muted">{a.sport}</span></div>
                    <time className="text-xs text-muted">{fmtDate(a.date, locale)}</time>
                  </div>
                ))}
              </div>
            )}
          </section>
          {!!data?.athletes.length && (
            <section>
              <h2 className="mb-4 text-lg font-bold">{t("dashboard.recommended")}</h2>
              <div className="grid gap-4 md:grid-cols-2">{data.athletes.map((a) => <AthleteCard key={a.id} athlete={a} />)}</div>
            </section>
          )}
        </div>
        <section className="card h-fit p-5">
          <div className="flex items-center justify-between"><h2 className="text-lg font-bold">{t("dashboard.upcoming")}</h2><Trophy size={18} className="text-lime-500" /></div>
          {data && !data.competitions.length ? <p className="mt-4 text-sm text-muted">{t("x.noCompetitions")}</p> : (
            <div className="mt-3 divide-y divide-line">
              {(data?.competitions ?? []).map((c) => (
                <Link href={`/competitions/${c.id}`} key={c.id} className="block py-4">
                  <span className="text-xs font-bold uppercase text-lime-500">{c.sport}</span>
                  <b className="mt-1 block text-sm">{c.title}</b>
                  <span className="mt-1 block text-xs text-muted">{fmtDate(c.date, locale)}{placeText(c.location) && ` · ${placeText(c.location)}`}</span>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
