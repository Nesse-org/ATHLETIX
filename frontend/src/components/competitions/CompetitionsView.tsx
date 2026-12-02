"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, MapPin, RefreshCw, Trophy, Users } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { sports } from "@/data/mock";
import { getCached } from "@/lib/api";
import { fmtDate, placeText } from "@/lib/format";
import type { Competition, Paged } from "@/types";

const LIMIT = 9;

export function CompetitionsView() {
  const { t, locale } = useApp();
  const [sport, setSport] = useState("");
  const [status, setStatus] = useState<"upcoming" | "completed">("upcoming");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Paged<Competition> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(false);
    getCached<Paged<Competition>>("/api/v1/competitions", { status, page, limit: LIMIT, ...(sport && { sport }) })
      .then((r) => { if (active) setData(r); })
      .catch(() => { if (active) setError(true); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [status, sport, page, reload]);

  const pages = data?.pagination.pages ?? 1;
  const tab = (s: "upcoming" | "completed") => (
    <button onClick={() => { setStatus(s); setPage(1); }} className={status === s ? "btn-primary h-10" : "btn-secondary h-10"} aria-pressed={status === s}>{t(`competitions.${s}`)}</button>
  );

  return (
    <div className="mx-auto max-w-7xl">
      <p className="eyebrow">{t("nav.competitions")}</p>
      <h1 className="mt-2 text-3xl font-black sm:text-4xl">{t("competitions.title")}</h1>
      <p className="mt-2 text-muted">{t("competitions.subtitle")}</p>
      <div className="mt-8 flex flex-col justify-between gap-3 border-b border-line pb-4 sm:flex-row">
        <div className="flex gap-2">{tab("upcoming")}{tab("completed")}</div>
        <select className="input w-full sm:w-56" value={sport} onChange={(e) => { setSport(e.target.value); setPage(1); }} aria-label={t("explore.sport")}><option value="">{t("common.all")}</option>{sports.map((s) => <option key={s} value={s}>{s}</option>)}</select>
      </div>

      {error ? (
        <div className="card mt-6 grid min-h-64 place-items-center p-8 text-center"><div><p className="font-bold">{t("x.loadError")}</p><button onClick={() => setReload((n) => n + 1)} className="btn-secondary mt-4"><RefreshCw size={16} />{t("x.retry")}</button></div></div>
      ) : loading && !data ? (
        <div className="mt-6 grid animate-pulse gap-5 md:grid-cols-2 xl:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="card h-64" />)}</div>
      ) : data && data.items.length ? (
        <>
          <div className={`mt-6 grid gap-5 transition-opacity md:grid-cols-2 xl:grid-cols-3 ${loading ? "opacity-60" : ""}`}>
            {data.items.map((c) => (
              <article className="card overflow-hidden" key={c.id}>
                <div className="flex h-28 items-end bg-[linear-gradient(135deg,#1a2e05,#26351e)] p-5"><span className="border border-lime-400/40 bg-lime-400/10 px-2 py-1 text-xs font-bold text-lime-300">{c.sport}</span></div>
                <div className="p-5">
                  <h2 className="text-xl font-bold">{c.title}</h2>
                  <div className="mt-4 space-y-2 text-sm text-muted">
                    <p className="flex gap-2"><CalendarDays size={17} className="shrink-0" />{fmtDate(c.date, locale)}</p>
                    {placeText(c.location) && <p className="flex gap-2"><MapPin size={17} className="shrink-0" />{placeText(c.location)}</p>}
                    <p className="flex gap-2"><Users size={17} className="shrink-0" />{c.participantsCount}{c.maxParticipants ? ` / ${c.maxParticipants}` : ""} {t("competitions.participants")}</p>
                  </div>
                  <div className="mt-5 flex justify-end border-t border-line pt-4"><Link className="btn-secondary h-10" href={`/competitions/${c.id}`}>{t("competitions.details")}</Link></div>
                </div>
              </article>
            ))}
          </div>
          {pages > 1 && (
            <nav className="mt-8 flex items-center justify-center gap-3" aria-label="Pagination">
              <button className="btn-secondary h-10 px-3" disabled={page <= 1 || loading} onClick={() => setPage((p) => p - 1)} aria-label={t("x.prev")}><ChevronLeft size={18} /></button>
              <span className="text-sm text-muted">{page} / {pages}</span>
              <button className="btn-secondary h-10 px-3" disabled={page >= pages || loading} onClick={() => setPage((p) => p + 1)} aria-label={t("x.next")}><ChevronRight size={18} /></button>
            </nav>
          )}
        </>
      ) : (
        <div className="card mt-6 grid min-h-64 place-items-center"><div className="text-center"><Trophy className="mx-auto text-muted" /><p className="mt-3 font-bold">{t("common.noResults")}</p></div></div>
      )}
    </div>
  );
}
