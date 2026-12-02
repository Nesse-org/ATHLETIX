"use client";
import { useEffect, useState } from "react";
import { Loader2, X } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { api, apiFieldErrors, apiMessage, invalidateCache } from "@/lib/api";
import { sports } from "@/data/mock";
import type { MyProfile, User } from "@/types";

const LEVELS = ["beginner", "amateur", "semi-pro", "professional"];

export function ProfileEditModal({ user, profile, onClose, onSaved }: {
  user: User; profile: MyProfile | null; onClose: () => void; onSaved: (user: User, profile: MyProfile | null) => void;
}) {
  const { t } = useApp();
  const isAthlete = user.role === "athlete";
  const [f, setF] = useState({
    firstName: user.firstName, lastName: user.lastName,
    sport: profile?.sport ?? "", birthDate: profile?.birthDate?.slice(0, 10) ?? "",
    country: profile?.country ?? "", city: profile?.city ?? "", weightCategory: profile?.weightCategory ?? "",
    heightCm: profile?.heightCm != null ? String(profile.heightCm) : "",
    experienceYears: profile?.experienceYears != null ? String(profile.experienceYears) : "",
    experienceLevel: profile?.experienceLevel ?? "", teamName: profile?.teamName ?? "", bio: profile?.bio ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF((p) => ({ ...p, [k]: e.target.value }));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;
    const local: Record<string, string> = {};
    if (f.firstName.trim().length < 2) local.firstName = t("x.nameMin");
    if (f.lastName.trim().length < 2) local.lastName = t("x.nameMin");
    if (isAthlete && !profile && !f.sport) local.sport = t("auth.required");
    setErrors(local);
    if (Object.keys(local).length) return;

    const body: Record<string, unknown> = { firstName: f.firstName.trim(), lastName: f.lastName.trim() };
    if (isAthlete) {
      if (f.sport) body.sport = f.sport;
      if (f.experienceLevel) body.experienceLevel = f.experienceLevel;
      Object.assign(body, {
        birthDate: f.birthDate, country: f.country.trim(), city: f.city.trim(), weightCategory: f.weightCategory.trim(),
        heightCm: f.heightCm, experienceYears: f.experienceYears, teamName: f.teamName.trim(), bio: f.bio.trim(),
      });
    }
    setSaving(true);
    setError("");
    try {
      const r = await api.put("/api/v1/users/me/profile", body);
      invalidateCache();
      onSaved(r.data.user, r.data.profile ?? null);
    } catch (err) {
      setErrors(apiFieldErrors(err));
      setError(apiMessage(err, t("auth.genericError")));
      setSaving(false);
    }
  }

  const err = (k: string) => errors[k] && <span className="mt-1 block text-xs text-red-500">{errors[k]}</span>;
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-black/70 p-4" role="dialog" aria-modal="true" aria-label={t("profile.editTitle")}>
      <form onSubmit={submit} noValidate className="card max-h-[90vh] w-full max-w-xl overflow-y-auto p-6">
        <div className="flex items-center justify-between"><h2 className="text-xl font-black">{t("profile.editTitle")}</h2><button type="button" onClick={onClose} className="grid size-9 place-items-center" aria-label={t("common.cancel")}><X /></button></div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <label><span className="label">{t("auth.firstName")}</span><input className="input" value={f.firstName} onChange={set("firstName")} maxLength={50} />{err("firstName")}</label>
          <label><span className="label">{t("auth.lastName")}</span><input className="input" value={f.lastName} onChange={set("lastName")} maxLength={50} />{err("lastName")}</label>
          {isAthlete && <>
            <label><span className="label">{t("profile.sport")}</span><select className="input" value={f.sport} onChange={set("sport")}><option value="">—</option>{sports.map((s) => <option key={s} value={s}>{s}</option>)}</select>{err("sport")}</label>
            <label><span className="label">{t("profile.experience")}</span><select className="input" value={f.experienceLevel} onChange={set("experienceLevel")}><option value="">—</option>{LEVELS.map((l) => <option key={l} value={l}>{t(`x.level.${l}`)}</option>)}</select></label>
            <label><span className="label">{t("x.country")}</span><input className="input" value={f.country} onChange={set("country")} maxLength={80} />{err("country")}</label>
            <label><span className="label">{t("x.city")}</span><input className="input" value={f.city} onChange={set("city")} maxLength={80} />{err("city")}</label>
            <label><span className="label">{t("x.birthDate")}</span><input type="date" className="input" value={f.birthDate} onChange={set("birthDate")} max={new Date().toISOString().slice(0, 10)} />{err("birthDate")}</label>
            <label><span className="label">{t("x.weightCategory")}</span><input className="input" value={f.weightCategory} onChange={set("weightCategory")} maxLength={40} placeholder="75 kg" />{err("weightCategory")}</label>
            <label><span className="label">{t("profile.height")} (cm)</span><input type="number" inputMode="numeric" className="input" value={f.heightCm} onChange={set("heightCm")} min={80} max={260} />{err("heightCm")}</label>
            <label><span className="label">{t("profile.years")}</span><input type="number" inputMode="numeric" className="input" value={f.experienceYears} onChange={set("experienceYears")} min={0} max={60} />{err("experienceYears")}</label>
            <label className="sm:col-span-2"><span className="label">{t("x.team")}</span><input className="input" value={f.teamName} onChange={set("teamName")} maxLength={100} /></label>
          </>}
        </div>
        {isAthlete && <label className="mt-5 block"><span className="label">{t("profile.bio")}</span><textarea className="input h-28 py-3" value={f.bio} onChange={set("bio")} maxLength={1000} />{err("bio")}</label>}
        {error && <p role="alert" className="mt-5 border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-500">{error}</p>}
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="btn-secondary">{t("common.cancel")}</button>
          <button disabled={saving} className="btn-primary">{saving ? <Loader2 size={18} className="animate-spin" /> : t("common.save")}</button>
        </div>
      </form>
    </div>
  );
}
