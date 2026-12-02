"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";
import { api, apiFieldErrors, apiMessage, invalidateCache } from "@/lib/api";
import { useApp } from "@/components/providers/AppProviders";
import type { Role } from "@/types";

type Errors = Record<string, string>;

/**
 * MUHIM: Field komponenti AuthForm'DAN TASHQARIDA e'lon qilingan.
 * Avval u AuthForm ichida edi — har render'da yangi komponent turi yaratilib, inputlar qayta
 * mount bo'lardi (forma tozalanishi, ko'rsatish/yashirish ishlamasligi sababi shu edi).
 */
function Field({ name, label, type = "text", hint, error, autoComplete, showLabel, hideLabel }: {
  name: string; label: string; type?: string; hint?: string; error?: string; autoComplete?: string; showLabel?: string; hideLabel?: string;
}) {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  return (
    <label className="block">
      <span className="label">{label}</span>
      <div className="relative">
        <input
          name={name}
          type={isPassword && show ? "text" : type}
          className={`input ${isPassword ? "pr-11" : ""}`}
          autoComplete={autoComplete}
          autoCapitalize={name === "email" || name === "username" ? "none" : undefined}
          spellCheck={false}
          aria-invalid={!!error}
        />
        {isPassword && (
          <button type="button" onClick={() => setShow((v) => !v)} className="absolute right-0 top-0 grid size-11 place-items-center text-muted" aria-label={show ? hideLabel : showLabel} aria-pressed={show}>
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {(error || hint) && <span className={`mt-1.5 block text-xs ${error ? "text-red-500" : "text-muted"}`}>{error || hint}</span>}
    </label>
  );
}

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const { t } = useApp();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [forgot, setForgot] = useState(false);
  const isRegister = mode === "register";

  const validate = (v: Record<string, string>) => {
    const e: Errors = {};
    const required = ["email", "password", ...(isRegister ? ["firstName", "lastName", "username"] : [])];
    required.forEach((k) => { if (!v[k]) e[k] = t("auth.required"); });
    if (v.email && !/^\S+@\S+\.\S+$/.test(v.email)) e.email = t("auth.invalidEmail");
    if (isRegister) {
      if (v.firstName && v.firstName.length < 2) e.firstName = t("x.nameMin");
      if (v.lastName && v.lastName.length < 2) e.lastName = t("x.nameMin");
      if (v.password && (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(v.password) || new TextEncoder().encode(v.password).length > 72)) e.password = t("auth.passwordRule");
      if (v.username && !/^[a-z0-9_.]{3,30}$/.test(v.username)) e.username = t("auth.usernameRule");
    }
    return e;
  };

  async function submit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    if (loading) return;
    setError("");
    const data = new FormData(ev.currentTarget);
    const get = (k: string) => String(data.get(k) ?? "");
    const values: Record<string, string> = {
      email: get("email").trim().toLowerCase(),
      password: get("password"), // paroldagi bo'shliqlar o'zgartirilmaydi
      ...(isRegister && { firstName: get("firstName").trim(), lastName: get("lastName").trim(), username: get("username").trim().toLowerCase() }),
    };
    const invalid = validate(values);
    setErrors(invalid);
    if (Object.keys(invalid).length) return;

    const payload = isRegister ? { ...values, role: (get("role") || "athlete") as Role } : values;
    setLoading(true);
    try {
      await api.post(`/api/v1/auth/${mode}`, payload);
      invalidateCache();
      router.replace("/dashboard");
    } catch (err) {
      setErrors(apiFieldErrors(err)); // server xatolari tegishli maydon ostida
      setError(apiMessage(err, t("auth.genericError")));
      setLoading(false); // muvaffaqiyatda sahifa almashadi; xatoda forma qiymatlari saqlanib qoladi
    }
  }

  const fieldProps = { showLabel: t("auth.show"), hideLabel: t("auth.hide") };
  return (
    <form onSubmit={submit} noValidate className="mt-8 space-y-5">
      {isRegister && (
        <div className="grid gap-5 sm:grid-cols-2">
          <Field name="firstName" label={t("auth.firstName")} autoComplete="given-name" error={errors.firstName} {...fieldProps} />
          <Field name="lastName" label={t("auth.lastName")} autoComplete="family-name" error={errors.lastName} {...fieldProps} />
        </div>
      )}
      {isRegister && <Field name="username" label={t("auth.username")} autoComplete="username" hint={t("auth.usernameRule")} error={errors.username} {...fieldProps} />}
      <Field name="email" type="email" label={t("auth.email")} autoComplete="email" error={errors.email} {...fieldProps} />
      <Field name="password" type="password" label={t("auth.password")} autoComplete={isRegister ? "new-password" : "current-password"} hint={isRegister ? t("auth.minPassword") : undefined} error={errors.password} {...fieldProps} />

      {isRegister ? (
        <fieldset>
          <legend className="label">{t("auth.role")}</legend>
          <div className="grid grid-cols-3 gap-2">
            {(["athlete", "coach", "organization"] as Role[]).map((r, i) => (
              <label key={r} className="cursor-pointer">
                <input className="peer sr-only" type="radio" name="role" value={r} defaultChecked={i === 0} />
                <span className="grid min-h-12 place-items-center border border-line px-2 text-center text-xs font-semibold transition peer-checked:border-lime-400 peer-checked:bg-lime-400/10 peer-focus-visible:ring-2 peer-focus-visible:ring-lime-400/40">{t(`auth.${r}`)}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : (
        <div className="flex justify-end text-sm">
          <button type="button" onClick={() => setForgot((v) => !v)} className="font-semibold text-lime-500">{t("auth.forgot")}</button>
        </div>
      )}

      {forgot && <div className="border border-line bg-canvas p-3 text-sm text-muted">{t("auth.forgotNote")}</div>}
      {error && (
        <div role="alert" className="flex gap-2 border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-500">
          <AlertCircle className="shrink-0" size={18} />{error}
        </div>
      )}
      <button disabled={loading} className="btn-primary w-full">
        {loading ? <Loader2 className="animate-spin" size={18} /> : isRegister ? t("auth.create") : t("auth.signIn")}
      </button>
      <p className="text-center text-sm text-muted">
        {t(isRegister ? "auth.haveAccount" : "auth.noAccount")}{" "}
        <Link className="font-bold text-ink underline decoration-lime-400 underline-offset-4" href={isRegister ? "/login" : "/register"}>{t(isRegister ? "auth.signIn" : "auth.create")}</Link>
      </p>
    </form>
  );
}
