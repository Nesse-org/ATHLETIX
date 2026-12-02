"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, CalendarDays, CheckCircle2, Clock, Loader2, MapPin, RefreshCw, Users } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { useUser } from "@/components/providers/UserContext";
import { api, apiMessage, apiStatus, getCached, invalidateCache } from "@/lib/api";
import { fmtDate, placeText } from "@/lib/format";
import type { Competition } from "@/types";

interface Detail { competition: Competition; registration: { status: string } | null }

export function CompetitionDetail({ id }: { id: string }) {
  const { t, locale } = useApp();
  const { user } = useUser();
  const [data, setData] = useState<Detail | null>(null);
  const [error, setError] = useState<"" | "notfound" | "failed">("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;
    setError("");
    getCached<Detail>(`/api/v1/competitions/${id}`, undefined, 0)
      .then((r) => { if (active) setData(r); })
      .catch((e) => { if (active) setError(apiStatus(e) === 404 || apiStatus(e) === 400 ? "notfound" : "failed"); });
    return () => { active = false; };
  }, [id, reload]);

  const register = useCallback(async () => {
    setBusy(true);
    setMsg("");
    try {
      const r = await api.post(`/api/v1/competitions/${id}/register`, {});
      invalidateCache();
      setData((d) => d && { competition: { ...d.competition, participantsCount: d.competition.participantsCount + 1 }, registration: { status: r.data.registration?.status ?? "pending" } });
    } catch (e) { setMsg(apiMessage(e, t("auth.genericError"))); } finally { setBusy(false); }
  }, [id, t]);

  const back = <Link href="/competitions" className="mb-6 inline-flex items-center gap-2 text-sm text-muted"><ArrowLeft size={16} />{t("nav.competitions")}</Link>;
  if (error) return <div className="mx-auto max-w-xl">{back}<div className="card p-8 text-center"><p className="font-bold">{error === "notfound" ? t("x.compNotFound") : t("x.loadError")}</p>{error === "failed" && <button onClick={() => setReload((n) => n + 1)} className="btn-secondary mt-4"><RefreshCw size={16} />{t("x.retry")}</button>}</div></div>;
  if (!data) return <div className="mx-auto max-w-4xl animate-pulse"><div className="card h-80" /></div>;

  const c = data.competition;
  const reg = data.registration;
  return (
    <div className="mx-auto max-w-4xl">
      {back}
      <article className="card overflow-hidden">
        <div className="flex h-36 items-end bg-[linear-gradient(135deg,#1a2e05,#26351e)] p-6"><span className="border border-lime-400/40 bg-lime-400/10 px-2 py-1 text-xs font-bold text-lime-300">{c.sport}</span></div>
        <div className="p-6 sm:p-8">
          <h1 className="text-3xl font-black">{c.title}</h1>
          <div className="mt-5 grid gap-3 text-sm text-muted sm:grid-cols-2">
            <p className="flex gap-2"><CalendarDays size={18} className="shrink-0" />{fmtDate(c.date, locale)}</p>
            {placeText(c.location) && <p className="flex gap-2"><MapPin size={18} className="shrink-0" />{placeText(c.location)}</p>}
            <p className="flex gap-2"><Users size={18} className="shrink-0" />{c.participantsCount}{c.maxParticipants ? ` / ${c.maxParticipants}` : ""} {t("competitions.participants")}</p>
            <p className="flex gap-2"><Clock size={18} className="shrink-0" />{t("x.deadline")}: {fmtDate(c.registrationDeadline, locale)}</p>
          </div>
          {c.description && <p className="mt-6 whitespace-pre-line break-words leading-7 text-muted">{c.description}</p>}
          <div className="mt-8 border-t border-line pt-6">
            {reg ? (
              <p className="flex items-center gap-2 font-semibold text-lime-500"><CheckCircle2 size={20} />{t("x.registered")} · {t(`x.status.${reg.status}`)}</p>
            ) : user.role !== "athlete" ? (
              <p className="text-sm text-muted">{t("x.athletesOnly")}</p>
            ) : c.isRegistrationOpen ? (
              <button onClick={register} disabled={busy} className="btn-primary">{busy ? <Loader2 size={18} className="animate-spin" /> : t("competitions.register")}</button>
            ) : <p className="text-sm font-semibold text-muted">{t("x.regClosed")}</p>}
            {msg && <p role="alert" className="mt-4 border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-500">{msg}</p>}
          </div>
        </div>
      </article>
    </div>
  );
}
