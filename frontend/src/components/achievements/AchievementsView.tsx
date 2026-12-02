"use client";
import { useCallback, useEffect, useState } from "react";
import { Award, Loader2, Medal, Plus, RefreshCw, Trash2, X } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { api, apiFieldErrors, apiMessage, getCached, invalidateCache } from "@/lib/api";
import { fmtDate, medalStyle } from "@/lib/format";
import { sports } from "@/data/mock";
import type { Achievement, Medal as MedalType } from "@/types";

const MEDALS: MedalType[] = ["gold", "silver", "bronze", "none"];

export function AchievementsView() {
  const { t, locale } = useApp();
  const [items, setItems] = useState<Achievement[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [add, setAdd] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;
    setFailed(false);
    getCached<{ items: Achievement[] }>("/api/v1/achievements/me")
      .then((r) => { if (active) setItems(r.items); })
      .catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [reload]);

  const refresh = useCallback(() => { invalidateCache(); setReload((n) => n + 1); }, []);
  async function remove(id: string) {
    if (!window.confirm(t("x.confirmDelete"))) return;
    try { await api.delete(`/api/v1/achievements/${id}`); setItems((p) => p?.filter((a) => a.id !== id) ?? p); invalidateCache(); } catch { /* ro'yxat o'zgarishsiz qoladi */ }
  }

  const count = (m: MedalType) => items?.filter((a) => a.medal === m).length ?? 0;
  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div><p className="eyebrow">{t("nav.achievements")}</p><h1 className="mt-2 text-3xl font-black sm:text-4xl">{t("achievements.title")}</h1><p className="mt-2 text-muted">{t("achievements.subtitle")}</p></div>
        <button onClick={() => setAdd(true)} className="btn-primary"><Plus size={18} />{t("achievements.add")}</button>
      </div>
      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        {(["gold", "silver", "bronze"] as const).map((m) => (
          <article className="card p-6" key={m}><span className={`grid size-12 place-items-center ${medalStyle[m]}`}><Medal size={26} /></span><b className="mt-5 block text-3xl">{items ? count(m) : "–"}</b><span className="text-sm text-muted">{t(`achievements.${m}`)}</span></article>
        ))}
      </div>
      <section className="card mt-6 p-5 sm:p-7">
        <h2 className="text-xl font-bold">{t("achievements.history")}</h2>
        {failed ? (
          <div className="mt-6 text-center"><p className="font-bold">{t("x.loadError")}</p><button onClick={refresh} className="btn-secondary mt-4"><RefreshCw size={16} />{t("x.retry")}</button></div>
        ) : !items ? (
          <div className="mt-5 space-y-3 animate-pulse">{[0, 1, 2].map((i) => <div key={i} className="h-20 border border-line" />)}</div>
        ) : items.length ? (
          <div className="mt-5 space-y-3">
            {items.map((a) => (
              <article className="flex flex-col gap-4 border border-line p-4 sm:flex-row sm:items-center" key={a.id}>
                <span className={`grid size-12 shrink-0 place-items-center ${medalStyle[a.medal]}`}><Award /></span>
                <div className="min-w-0 flex-1"><h3 className="truncate font-bold">{a.competitionName}</h3><p className="text-sm text-muted">{[a.sport, a.place && `#${a.place}`, a.description].filter(Boolean).join(" · ")}</p></div>
                <span className="text-sm text-muted">{fmtDate(a.date, locale)}</span>
                <span className="w-20 text-sm font-bold">{a.medal !== "none" && t(`achievements.${a.medal}`)}</span>
                <button onClick={() => remove(a.id)} className="grid size-9 place-items-center text-muted hover:text-red-500" aria-label={t("x.delete")}><Trash2 size={18} /></button>
              </article>
            ))}
          </div>
        ) : <p className="mt-5 text-muted">{t("x.noAchievements")}</p>}
      </section>
      {add && <AddAchievement onClose={() => setAdd(false)} onAdded={() => { setAdd(false); refresh(); }} />}
    </div>
  );
}

function AddAchievement({ onClose, onAdded }: { onClose: () => void; onAdded: () => void }) {
  const { t } = useApp();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const today = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (saving) return;
    const d = new FormData(e.currentTarget);
    const g = (k: string) => String(d.get(k) ?? "").trim();
    const local: Record<string, string> = {};
    if (g("competitionName").length < 2) local.competitionName = t("auth.required");
    if (!g("date")) local.date = t("auth.required");
    else if (g("date") > today) local.date = t("x.futureDate");
    setErrors(local);
    if (Object.keys(local).length) return;
    setSaving(true);
    setError("");
    try {
      await api.post("/api/v1/achievements", { competitionName: g("competitionName"), date: g("date"), medal: g("medal") || "none", ...(g("sport") && { sport: g("sport") }), place: g("place"), description: g("description") });
      onAdded();
    } catch (err) { setErrors(apiFieldErrors(err)); setError(apiMessage(err, t("auth.genericError"))); setSaving(false); }
  }
  const err = (k: string) => errors[k] && <span className="mt-1 block text-xs text-red-500">{errors[k]}</span>;
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-black/70 p-4" role="dialog" aria-modal="true" aria-label={t("achievements.add")}>
      <form onSubmit={submit} noValidate className="card max-h-[90vh] w-full max-w-lg overflow-y-auto p-6">
        <div className="flex justify-between"><h2 className="text-xl font-black">{t("achievements.add")}</h2><button type="button" onClick={onClose} aria-label={t("common.cancel")}><X /></button></div>
        <div className="mt-5 space-y-4">
          <label className="block"><span className="label">{t("achievements.event")}</span><input name="competitionName" maxLength={150} className="input" />{err("competitionName")}</label>
          <div className="grid grid-cols-2 gap-4">
            <label className="block"><span className="label">{t("achievements.date")}</span><input name="date" type="date" max={today} className="input" />{err("date")}</label>
            <label className="block"><span className="label">{t("achievements.medal")}</span><select name="medal" className="input" defaultValue="gold">{MEDALS.map((m) => <option key={m} value={m}>{m === "none" ? "—" : t(`achievements.${m}`)}</option>)}</select></label>
            <label className="block"><span className="label">{t("explore.sport")}</span><select name="sport" className="input"><option value="">—</option>{sports.map((s) => <option key={s} value={s}>{s}</option>)}</select></label>
            <label className="block"><span className="label">{t("x.place")}</span><input name="place" type="number" inputMode="numeric" min={1} max={10000} className="input" />{err("place")}</label>
          </div>
          <label className="block"><span className="label">{t("x.description")}</span><textarea name="description" maxLength={500} className="input h-24 py-3" />{err("description")}</label>
        </div>
        {error && <p role="alert" className="mt-4 border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-500">{error}</p>}
        <div className="mt-6 flex justify-end gap-2"><button type="button" onClick={onClose} className="btn-secondary">{t("common.cancel")}</button><button disabled={saving} className="btn-primary">{saving ? <Loader2 size={18} className="animate-spin" /> : t("common.save")}</button></div>
      </form>
    </div>
  );
}
