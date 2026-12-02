"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Award, BadgeCheck, CalendarDays, Edit3, MapPin, Medal, RefreshCw, Ruler, Scale, Trophy, Users } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { useUser } from "@/components/providers/UserContext";
import { apiStatus, getCached } from "@/lib/api";
import { fmtDate, initialsOf, medalStyle } from "@/lib/format";
import type { Achievement, Athlete, Competition, MyProfile, Role } from "@/types";
import { ProfileEditModal } from "./ProfileEditModal";

interface Registration { id: string; status: string; createdAt: string; competition: Pick<Competition, "id" | "title" | "date" | "sport"> }

/** username berilsa — boshqa sportchining ommaviy profili; berilmasa — o'z profilingiz (tahrirlash mumkin) */
export function ProfileView({ username }: { username?: string }) {
  const { t, locale } = useApp();
  const { user, setUser } = useUser();
  const isOwn = !username || username === user.username;

  const [profile, setProfile] = useState<MyProfile | null>(null);
  const [pub, setPub] = useState<(Athlete & { role?: Role; joinedAt?: string }) | null>(null);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [regs, setRegs] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<"" | "notfound" | "failed">("");
  const [editing, setEditing] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    const run = isOwn
      ? Promise.all([
          getCached<{ profile: MyProfile | null }>("/api/v1/users/me/profile"),
          getCached<{ items: Achievement[] }>("/api/v1/achievements/me"),
          getCached<{ items: Registration[] }>("/api/v1/competitions/registrations/me"),
        ]).then(([p, a, r]) => { if (!active) return; setProfile(p.profile); setAchievements(a.items); setRegs(r.items); })
      : getCached<{ athlete: Athlete & { role?: Role; joinedAt?: string }; achievements: Achievement[] }>(`/api/v1/athletes/${username}`)
          .then((r) => { if (!active) return; setPub(r.athlete); setAchievements(r.achievements); });
    run.catch((e) => { if (active) setError(apiStatus(e) === 404 ? "notfound" : "failed"); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [isOwn, username, reload]);

  // "?edit=true" (Dashboard'dagi "Profilni to'ldirish" tugmasi)
  useEffect(() => {
    if (isOwn && new URLSearchParams(window.location.search).get("edit") === "true") setEditing(true);
  }, [isOwn]);

  const closeEdit = useCallback(() => setEditing(false), []);

  if (loading) return <div className="mx-auto max-w-6xl animate-pulse space-y-6" aria-busy><div className="card h-72" /><div className="grid gap-6 lg:grid-cols-2"><div className="card h-64" /><div className="card h-64" /></div></div>;
  if (error) return (
    <div className="card mx-auto grid min-h-64 max-w-xl place-items-center p-8 text-center"><div>
      <p className="font-bold">{error === "notfound" ? t("x.athleteNotFound") : t("x.loadError")}</p>
      {error === "failed" ? <button onClick={() => setReload((n) => n + 1)} className="btn-secondary mt-4"><RefreshCw size={16} />{t("x.retry")}</button> : <Link href="/explore" className="btn-secondary mt-4">{t("nav.explore")}</Link>}
    </div></div>
  );

  // Ko'rinish uchun yagona shakl
  const v = isOwn
    ? {
        firstName: user.firstName, lastName: user.lastName, username: user.username, role: user.role, verified: !!user.isVerifiedAccount,
        sport: profile?.sport, city: profile?.city ?? "", country: profile?.country ?? "", weightCategory: profile?.weightCategory ?? "",
        level: profile?.experienceLevel, years: profile?.experienceYears ?? 0, heightCm: profile?.heightCm ?? null, bio: profile?.bio ?? "", team: profile?.teamName ?? "",
        age: profile?.birthDate ? Math.floor((Date.now() - new Date(profile.birthDate).getTime()) / (365.25 * 24 * 3600 * 1000)) : null,
        joined: user.createdAt,
      }
    : pub && {
        firstName: pub.firstName, lastName: pub.lastName, username: pub.username, role: (pub.role ?? "athlete") as string, verified: pub.verified,
        sport: pub.sport, city: pub.city, country: pub.country, weightCategory: pub.weightCategory,
        level: pub.experienceLevel, years: pub.experienceYears, heightCm: pub.heightCm, bio: pub.bio, team: pub.teamName, age: pub.age, joined: pub.joinedAt,
      };
  if (!v) return null;

  const isAthlete = v.role === "athlete";
  const location = [v.city, v.country].filter(Boolean).join(", ");
  const subtitle = isAthlete ? [v.sport, v.level && t(`x.level.${v.level}`)].filter(Boolean).join(" · ") : t(`auth.${v.role}`);
  const count = (m: string) => achievements.filter((a) => a.medal === m).length;
  const details = [
    [Trophy, v.sport ?? "—", "sport"], [CalendarDays, v.age != null ? String(v.age) : "—", "age"],
    [Scale, v.weightCategory || "—", "weight"], [Ruler, v.heightCm ? `${v.heightCm} cm` : "—", "height"],
  ] as const;

  return (
    <div className="mx-auto max-w-6xl">
      <section className="card overflow-hidden">
        <div className="h-36 bg-[linear-gradient(115deg,#1a2e05,#365314_45%,#101410)] sm:h-48" />
        <div className="px-5 pb-6 sm:px-8">
          <div className="-mt-12 flex flex-col justify-between gap-5 sm:-mt-14 sm:flex-row sm:items-end">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              <div className="grid size-24 place-items-center border-4 border-surface bg-lime-400 text-2xl font-black text-lime-950 sm:size-28">{initialsOf(v.firstName, v.lastName)}</div>
              <div className="pb-1">
                <div className="flex items-center gap-2"><h1 className="text-2xl font-black sm:text-3xl">{v.firstName} {v.lastName}</h1>{v.verified && <BadgeCheck className="text-lime-500" size={20} aria-label="Verified" />}</div>
                <p className="mt-1 text-muted">@{v.username}{subtitle && ` · ${subtitle}`}</p>
              </div>
            </div>
            {isOwn && <button onClick={() => setEditing(true)} className="btn-secondary self-start sm:self-auto"><Edit3 size={16} />{t("common.edit")}</button>}
          </div>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
            {location && <span className="flex items-center gap-1.5"><MapPin size={16} />{location}</span>}
            {v.joined && <span className="flex items-center gap-1.5"><CalendarDays size={16} />{t("x.joined")} {new Date(v.joined).getFullYear()}</span>}
            {v.team && <span className="flex items-center gap-1.5"><Users size={16} />{v.team}</span>}
          </div>
        </div>
      </section>

      {isOwn && isAthlete && !profile && (
        <div className="mt-6 flex flex-col items-start justify-between gap-3 border border-lime-400/40 bg-lime-400/10 p-4 sm:flex-row sm:items-center">
          <p className="text-sm font-semibold">{t("x.completeProfile")}</p>
          <button onClick={() => setEditing(true)} className="btn-primary h-10">{t("dashboard.finish")}</button>
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[.72fr_1.28fr]">
        <div className="space-y-6">
          <section className="card p-6">
            <h2 className="text-lg font-bold">{t("profile.about")}</h2>
            <p className="mt-4 whitespace-pre-line break-words leading-7 text-muted">{v.bio || t("x.noBio")}</p>
            {isAthlete && (
              <div className="mt-6 grid grid-cols-2 gap-px bg-line">
                {details.map(([Icon, value, key]) => (
                  <div className="bg-surface py-4 pr-2" key={key}><Icon size={17} className="text-lime-500" /><span className="mt-2 block text-xs text-muted">{t(`profile.${key}`)}</span><b className="break-words text-sm">{value}</b></div>
                ))}
              </div>
            )}
          </section>
          {isAthlete && (
            <section className="card p-6">
              <h2 className="text-lg font-bold">{t("profile.stats")}</h2>
              <div className="mt-4 grid grid-cols-3 text-center">
                <div><b className="block text-2xl">{count("gold")}</b><span className="text-xs text-muted">{t("achievements.gold")}</span></div>
                <div className="border-x border-line"><b className="block text-2xl">{count("silver")}</b><span className="text-xs text-muted">{t("achievements.silver")}</span></div>
                <div><b className="block text-2xl">{count("bronze")}</b><span className="text-xs text-muted">{t("achievements.bronze")}</span></div>
              </div>
              <p className="mt-5 border-t border-line pt-4 text-sm text-muted">{t("profile.years")}: <b className="text-ink">{v.years}</b></p>
            </section>
          )}
        </div>

        <div className="space-y-6">
          <section className="card p-6">
            <div className="flex items-center justify-between"><h2 className="text-lg font-bold">{t("nav.achievements")}</h2><Award className="text-lime-500" /></div>
            {achievements.length ? (
              <div className="mt-4 divide-y divide-line">
                {achievements.map((a) => (
                  <div className="flex items-center gap-4 py-4" key={a.id}>
                    <span className={`grid size-10 shrink-0 place-items-center ${medalStyle[a.medal]}`}><Medal size={20} /></span>
                    <div className="min-w-0 flex-1"><b className="block truncate text-sm">{a.competitionName}</b><p className="text-xs text-muted">{[a.sport, a.place && `#${a.place}`].filter(Boolean).join(" · ")}</p></div>
                    <time className="shrink-0 text-xs text-muted">{fmtDate(a.date, locale)}</time>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-muted">{t("x.noAchievements")} {isOwn && <Link href="/achievements" className="font-bold text-lime-500">{t("achievements.add")}</Link>}</p>
            )}
          </section>
          {isOwn && (
            <section className="card p-6">
              <h2 className="text-lg font-bold">{t("profile.competitionHistory")}</h2>
              {regs.length ? (
                <div className="mt-4 divide-y divide-line">
                  {regs.map((r) => (
                    <Link key={r.id} href={`/competitions/${r.competition.id}`} className="flex items-center justify-between gap-3 py-4 text-sm">
                      <span className="min-w-0"><b className="block truncate">{r.competition.title}</b><span className="text-xs text-muted">{fmtDate(r.competition.date, locale)}</span></span>
                      <span className="shrink-0 border border-line px-2 py-1 text-xs font-semibold">{t(`x.status.${r.status}`)}</span>
                    </Link>
                  ))}
                </div>
              ) : <p className="mt-4 text-sm text-muted">{t("x.noRegistrations")} <Link href="/competitions" className="font-bold text-lime-500">{t("nav.competitions")}</Link></p>}
            </section>
          )}
        </div>
      </div>

      {editing && isOwn && (
        <ProfileEditModal user={user} profile={profile} onClose={closeEdit} onSaved={(u, p) => { setUser(u); setProfile(p); setEditing(false); }} />
      )}
    </div>
  );
}
