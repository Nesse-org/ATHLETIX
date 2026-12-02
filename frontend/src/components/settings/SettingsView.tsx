"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckCircle2, Eye, EyeOff, Globe, KeyRound, Loader2, LogOut, Moon, Sun, UserRound } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { useUser } from "@/components/providers/UserContext";
import { api, apiFieldErrors, apiMessage, invalidateCache } from "@/lib/api";
import type { Locale } from "@/types";

const tabs = [["account", UserRound], ["language", Globe], ["theme", Moon], ["security", KeyRound]] as const;

export function SettingsView() {
  const { t, locale, setLocale, theme, setTheme } = useApp();
  const { user } = useUser();
  const router = useRouter();
  const [tab, setTab] = useState<string>("account");

  async function logout() {
    try { await api.post("/api/v1/auth/logout"); } finally { invalidateCache(); router.replace("/login"); }
  }

  const ro = (label: string, value: string) => <label className="block"><span className="label">{label}</span><input disabled readOnly className="input opacity-70" value={value} /></label>;
  return (
    <div className="mx-auto max-w-5xl">
      <p className="eyebrow">{t("nav.settings")}</p>
      <h1 className="mt-2 text-3xl font-black sm:text-4xl">{t("settings.title")}</h1>
      <p className="mt-2 text-muted">{t("settings.subtitle")}</p>
      <div className="mt-8 grid gap-6 md:grid-cols-[220px_1fr]">
        <nav className="card h-fit p-2">
          {tabs.map(([key, Icon]) => <button key={key} onClick={() => setTab(key)} className={`flex w-full items-center gap-3 px-3 py-3 text-sm font-semibold ${tab === key ? "bg-lime-400 text-lime-950" : "text-muted hover:bg-canvas hover:text-ink"}`}><Icon size={18} />{t(`settings.${key}`)}</button>)}
        </nav>
        <section className="card min-h-[400px] p-6 sm:p-8">
          {tab === "account" && (
            <>
              <h2 className="text-xl font-bold">{t("settings.account")}</h2>
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                {ro(t("auth.firstName"), user.firstName)}{ro(t("auth.lastName"), user.lastName)}{ro(t("auth.email"), user.email)}{ro(t("auth.username"), user.username)}
              </div>
              <p className="mt-5 text-sm text-muted">{t("x.editInProfile")}</p>
              <button onClick={logout} className="btn-secondary mt-8 text-red-500"><LogOut size={17} />{t("nav.logout")}</button>
            </>
          )}
          {tab === "language" && (
            <>
              <h2 className="text-xl font-bold">{t("settings.language")}</h2>
              <p className="mt-2 text-muted">{t("settings.languageHint")}</p>
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {(["uz", "ru", "en"] as Locale[]).map((l) => <button key={l} onClick={() => setLocale(l)} aria-pressed={locale === l} className={`border p-5 text-left font-bold transition ${locale === l ? "border-lime-400 bg-lime-400/10" : "border-line"}`}>{l === "uz" ? "O‘zbekcha" : l === "ru" ? "Русский" : "English"}</button>)}
              </div>
            </>
          )}
          {tab === "theme" && (
            <>
              <h2 className="text-xl font-bold">{t("settings.theme")}</h2>
              <p className="mt-2 text-muted">{t("settings.themeHint")}</p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {(["dark", "light"] as const).map((v) => <button key={v} onClick={() => setTheme(v)} aria-pressed={theme === v} className={`flex items-center gap-3 border p-5 font-bold transition ${theme === v ? "border-lime-400 bg-lime-400/10" : "border-line"}`}>{v === "dark" ? <Moon /> : <Sun />}{t(`settings.${v}`)}</button>)}
              </div>
            </>
          )}
          {tab === "security" && <PasswordForm />}
        </section>
      </div>
    </div>
  );
}

function PasswordInput({ name, label, autoComplete, error, hint }: { name: string; label: string; autoComplete: string; error?: string; hint?: string }) {
  const { t } = useApp();
  const [show, setShow] = useState(false);
  return (
    <label className="block">
      <span className="label">{label}</span>
      <div className="relative">
        <input name={name} type={show ? "text" : "password"} autoComplete={autoComplete} className="input pr-11" aria-invalid={!!error} />
        <button type="button" onClick={() => setShow((v) => !v)} className="absolute right-0 top-0 grid size-11 place-items-center text-muted" aria-label={t(show ? "auth.hide" : "auth.show")} aria-pressed={show}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
      </div>
      {(error || hint) && <span className={`mt-1.5 block text-xs ${error ? "text-red-500" : "text-muted"}`}>{error || hint}</span>}
    </label>
  );
}

function PasswordForm() {
  const { t } = useApp();
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (saving) return;
    const form = e.currentTarget;
    const d = new FormData(form);
    const cur = String(d.get("currentPassword") ?? "");
    const next = String(d.get("newPassword") ?? "");
    const again = String(d.get("confirmPassword") ?? "");
    const local: Record<string, string> = {};
    if (!cur) local.currentPassword = t("auth.required");
    if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(next) || new TextEncoder().encode(next).length > 72) local.newPassword = t("auth.passwordRule");
    if (next !== again) local.confirmPassword = t("x.passwordMismatch");
    setErrors(local);
    setDone(false);
    setError("");
    if (Object.keys(local).length) return;
    setSaving(true);
    try {
      await api.put("/api/v1/users/me/password", { currentPassword: cur, newPassword: next });
      form.reset();
      setDone(true);
    } catch (err) { setErrors(apiFieldErrors(err)); setError(apiMessage(err, t("auth.genericError"))); } finally { setSaving(false); }
  }

  return (
    <>
      <h2 className="text-xl font-bold">{t("settings.security")}</h2>
      <form onSubmit={submit} noValidate className="mt-6 max-w-md space-y-5">
        <PasswordInput name="currentPassword" label={t("x.currentPassword")} autoComplete="current-password" error={errors.currentPassword} />
        <PasswordInput name="newPassword" label={t("x.newPassword")} autoComplete="new-password" error={errors.newPassword} hint={t("auth.minPassword")} />
        <PasswordInput name="confirmPassword" label={t("x.confirmPassword")} autoComplete="new-password" error={errors.confirmPassword} />
        {error && !Object.keys(errors).length && <p role="alert" className="border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-500">{error}</p>}
        {done && <p role="status" className="flex items-center gap-2 border border-lime-400/40 bg-lime-400/10 p-3 text-sm font-semibold"><CheckCircle2 size={18} className="text-lime-500" />{t("x.passwordChanged")}</p>}
        <button disabled={saving} className="btn-primary">{saving ? <Loader2 size={18} className="animate-spin" /> : t("common.save")}</button>
      </form>
    </>
  );
}
