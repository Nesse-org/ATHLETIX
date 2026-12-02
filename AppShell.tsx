"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Award, Compass, LayoutDashboard, Loader2, LogOut, Menu, RefreshCw, Settings, ShieldAlert, Trophy, UserRound, X } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { LanguageSwitcher, ThemeToggle } from "@/components/ui/Controls";
import { useApp } from "@/components/providers/AppProviders";
import { UserContext } from "@/components/providers/UserContext";
import { api, apiStatus, invalidateCache } from "@/lib/api";
import type { User } from "@/types";

const nav = [
  ["/dashboard", LayoutDashboard, "nav.dashboard"],
  ["/profile", UserRound, "nav.profile"],
  ["/explore", Compass, "nav.explore"],
  ["/competitions", Trophy, "nav.competitions"],
  ["/achievements", Award, "nav.achievements"],
  ["/settings", Settings, "nav.settings"],
] as const;

type Status = "loading" | "ready" | "unauthorized" | "failed";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { t, locale } = useApp();
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<Status>("loading");

  const load = useCallback(() => {
    let active = true;
    setStatus("loading");
    api.get("/api/v1/auth/me")
      .then((r) => { if (active) { setUser(r.data.user); setStatus("ready"); } })
      .catch((e) => { if (active) setStatus(apiStatus(e) === 401 ? "unauthorized" : "failed"); });
    return () => { active = false; };
  }, []);
  useEffect(() => load(), [load]);
  useEffect(() => setOpen(false), [path]); // mobil menyu sahifa almashganda yopiladi

  async function logout() {
    try { await api.post("/api/v1/auth/logout"); } finally { invalidateCache(); setUser(null); router.replace("/login"); }
  }

  const ctx = useMemo(() => (user ? { user, setUser } : null), [user]);

  if (status === "loading") return <div className="grid min-h-screen place-items-center"><div className="text-center"><Loader2 className="mx-auto animate-spin text-lime-400" /><p className="mt-3 text-sm text-muted">{t("common.loading")}</p></div></div>;
  if (status === "unauthorized") return (
    <div className="grid min-h-screen place-items-center p-6"><div className="card max-w-md p-8 text-center"><ShieldAlert className="mx-auto text-lime-500" size={40} /><h1 className="mt-5 text-2xl font-black">{t("auth.welcome")}</h1><p className="mt-2 text-muted">{t("auth.loginSub")}</p><Link href="/login" className="btn-primary mt-6 w-full">{t("nav.login")}</Link></div></div>
  );
  if (status === "failed" || !ctx || !user) return (
    <div className="grid min-h-screen place-items-center p-6"><div className="card max-w-md p-8 text-center"><ShieldAlert className="mx-auto text-amber-500" size={40} /><h1 className="mt-5 text-2xl font-black">{t("x.serverDown")}</h1><p className="mt-2 text-muted">{t("x.serverDownHint")}</p><button onClick={() => load()} className="btn-primary mt-6 w-full"><RefreshCw size={17} />{t("x.retry")}</button></div></div>
  );

  const initials = `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}`.toUpperCase();
  const sidebar = (
    <>
      <div className="flex h-16 items-center border-b border-line px-5"><Logo /></div>
      <nav className="flex-1 space-y-1 p-3">
        {nav.map(([href, Icon, key]) => {
          const active = path === href || path.startsWith(`${href}/`);
          return <Link key={href} href={href} className={`flex items-center gap-3 px-3 py-3 text-sm font-semibold transition ${active ? "bg-lime-400 text-lime-950" : "text-muted hover:bg-canvas hover:text-ink"}`}><Icon size={19} />{t(key)}</Link>;
        })}
      </nav>
      <div className="border-t border-line p-3"><button onClick={logout} className="flex w-full items-center gap-3 px-3 py-3 text-sm font-semibold text-muted hover:text-red-500"><LogOut size={19} />{t("nav.logout")}</button></div>
    </>
  );

  return (
    <UserContext.Provider value={ctx}>
      <div className="min-h-screen lg:grid lg:grid-cols-[240px_1fr]">
        <aside className="fixed inset-y-0 left-0 z-50 hidden w-60 flex-col border-r border-line bg-surface lg:flex">{sidebar}</aside>
        {open && (
          <>
            <button className="fixed inset-0 z-40 bg-black/60 lg:hidden" aria-label="Close menu" onClick={() => setOpen(false)} />
            <aside className="fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col bg-surface lg:hidden"><button onClick={() => setOpen(false)} className="absolute right-3 top-3 grid size-10 place-items-center" aria-label="Close menu"><X /></button>{sidebar}</aside>
          </>
        )}
        <div className="min-w-0 lg:col-start-2">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-canvas/95 px-4 backdrop-blur sm:px-6">
            <button onClick={() => setOpen(true)} className="grid size-10 place-items-center lg:hidden" aria-label="Open menu"><Menu /></button>
            <div className="hidden lg:block"><p className="text-sm text-muted" suppressHydrationWarning>{new Date().toLocaleDateString(locale === "uz" ? "uz-UZ" : locale === "ru" ? "ru-RU" : "en-US", { weekday: "long", month: "long", day: "numeric" })}</p></div>
            <div className="flex items-center gap-2">
              <LanguageSwitcher /><ThemeToggle />
              <Link href="/profile" className="ml-1 flex items-center gap-2 border-l border-line pl-3">
                <span className="grid size-9 place-items-center bg-lime-400 text-xs font-black text-lime-950">{initials || "•"}</span>
                <span className="hidden text-sm font-semibold sm:block">{user.firstName}</span>
              </Link>
            </div>
          </header>
          <main className="p-4 sm:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </UserContext.Provider>
  );
}
