"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Locale } from "@/types";
import { lookup } from "@/i18n/dictionaries";

type Theme = "dark"|"light";
interface AppContextValue { locale: Locale; setLocale:(v:Locale)=>void; t:(key:string)=>string; theme:Theme; setTheme:(v:Theme)=>void; }
const AppContext = createContext<AppContextValue|null>(null);
export function AppProviders({children}:{children:React.ReactNode}) {
  const [locale,setLocaleState]=useState<Locale>("uz"); const [theme,setThemeState]=useState<Theme>("dark");
  useEffect(()=>{ const saved=(document.cookie.match(/(?:^|; )athletix-locale=([^;]*)/)?.[1] as Locale); if (["uz","ru","en"].includes(saved)) setLocaleState(saved); const stored=localStorage.getItem("athletix-theme") as Theme; const next=stored==="light"?"light":"dark"; setThemeState(next); document.documentElement.classList.toggle("dark",next==="dark"); },[]);
  const setLocale=useCallback((v:Locale)=>{setLocaleState(v);document.cookie=`athletix-locale=${v};path=/;max-age=31536000;samesite=lax`;document.documentElement.lang=v;},[]);
  const setTheme=useCallback((v:Theme)=>{setThemeState(v);localStorage.setItem("athletix-theme",v);document.documentElement.classList.toggle("dark",v==="dark");},[]);
  const value=useMemo(()=>({locale,setLocale,t:(k:string)=>lookup(locale,k),theme,setTheme}),[locale,setLocale,theme,setTheme]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
export function useApp(){const value=useContext(AppContext);if(!value)throw new Error("useApp must be used inside AppProviders");return value;}
