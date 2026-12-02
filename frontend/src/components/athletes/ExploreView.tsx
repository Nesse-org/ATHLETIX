"use client";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Filter, RefreshCw, Search, SlidersHorizontal } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { sports } from "@/data/mock";
import { getCached } from "@/lib/api";
import { useDebounce } from "@/lib/hooks";
import type { Athlete, Paged } from "@/types";
import { AthleteCard, AthleteCardSkeleton } from "./AthleteCard";

const LIMIT = 12;
const LEVELS = ["beginner", "amateur", "semi-pro", "professional"];

export function ExploreView() {
  const { t } = useApp();
  const [q, setQ] = useState("");
  const [sport, setSport] = useState("");
  const [level, setLevel] = useState("");
  const [location, setLocation] = useState("");
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState(false);
  const [data, setData] = useState<Paged<Athlete> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reload, setReload] = useState(0);

  // Qidiruv matni debounce qilinadi: har bosilgan harfga so'rov ketmaydi
  const dq = useDebounce(q.trim());
  const dloc = useDebounce(location.trim());

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(false);
    getCached<Paged<Athlete>>("/api/v1/athletes", {
      page, limit: LIMIT,
      ...(dq && { q: dq }), ...(sport && { sport }), ...(level && { experienceLevel: level }), ...(dloc && { location: dloc }),
    })
      .then((r) => { if (active) setData(r); })
      .catch(() => { if (active) setError(true); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [dq, sport, level, dloc, page, reload]);

  const change = <T,>(set: (v: T) => void) => (v: T) => { set(v); setPage(1); };
  const clear = () => { setQ(""); setSport(""); setLevel(""); setLocation(""); setPage(1); };
  const pages = data?.pagination.pages ?? 1;

  return (
    <div className="mx-auto max-w-7xl">
      <p className="eyebrow">{t("nav.explore")}</p>
      <h1 className="mt-2 text-3xl font-black sm:text-4xl">{t("explore.title")}</h1>
      <p className="mt-2 text-muted">{t("explore.subtitle")}</p>
      <div className="mt-8 flex gap-2">
        <label className="relative flex-1"><Search className="absolute left-3 top-3 text-muted" size={18} /><input value={q} onChange={(e) => change(setQ)(e.target.value)} maxLength={60} className="input pl-10" placeholder={t("explore.placeholder")} /></label>
        <button onClick={() => setFilters((v) => !v)} className="btn-secondary lg:hidden" aria-expanded={filters}><SlidersHorizontal size={18} /><span className="hidden sm:inline">{t("explore.filters")}</span></button>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[250px_1fr]">
        <aside className={`card h-fit p-5 ${filters ? "block" : "hidden"} lg:block`}>
          <h2 className="flex items-center gap-2 font-bold"><Filter size={18} />{t("explore.filters")}</h2>
          <div className="mt-5 space-y-5">
            <label className="block"><span className="label">{t("explore.sport")}</span><select value={sport} onChange={(e) => change(setSport)(e.target.value)} className="input"><option value="">{t("common.all")}</option>{sports.map((s) => <option key={s} value={s}>{s}</option>)}</select></label>
            <label className="block"><span className="label">{t("explore.experience")}</span><select value={level} onChange={(e) => change(setLevel)(e.target.value)} className="input"><option value="">{t("common.all")}</option>{LEVELS.map((l) => <option key={l} value={l}>{t(`x.level.${l}`)}</option>)}</select></label>
            <label className="block"><span className="label">{t("explore.location")}</span><input value={location} onChange={(e) => change(setLocation)(e.target.value)} maxLength={80} className="input" /></label>
            <button onClick={clear} className="btn-secondary w-full">{t("common.clear")}</button>
          </div>
        </aside>
        <section aria-live="polite">
          {data && !error && <p className="mb-4 text-sm text-muted"><b className="text-ink">{data.pagination.total}</b> {t("explore.results")}</p>}
          {error ? (
            <div className="card grid min-h-64 place-items-center p-8 text-center"><div><p className="font-bold">{t("x.loadError")}</p><button onClick={() => setReload((n) => n + 1)} className="btn-secondary mt-4"><RefreshCw size={16} />{t("x.retry")}</button></div></div>
          ) : loading && !data ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <AthleteCardSkeleton key={i} />)}</div>
          ) : data && data.items.length ? (
            <>
              <div className={`grid gap-4 transition-opacity md:grid-cols-2 xl:grid-cols-3 ${loading ? "opacity-60" : ""}`}>{data.items.map((a) => <AthleteCard key={a.id} athlete={a} />)}</div>
              {pages > 1 && (
                <nav className="mt-8 flex items-center justify-center gap-3" aria-label="Pagination">
                  <button className="btn-secondary h-10 px-3" disabled={page <= 1 || loading} onClick={() => setPage((p) => p - 1)} aria-label={t("x.prev")}><ChevronLeft size={18} /></button>
                  <span className="text-sm text-muted">{page} / {pages}</span>
                  <button className="btn-secondary h-10 px-3" disabled={page >= pages || loading} onClick={() => setPage((p) => p + 1)} aria-label={t("x.next")}><ChevronRight size={18} /></button>
                </nav>
              )}
            </>
          ) : (
            <div className="card grid min-h-64 place-items-center p-8 text-center"><div><Search className="mx-auto text-muted" /><h2 className="mt-4 font-bold">{t("common.noResults")}</h2><button onClick={clear} className="mt-3 text-sm font-bold text-lime-500">{t("common.clear")}</button></div></div>
          )}
        </section>
      </div>
    </div>
  );
}
