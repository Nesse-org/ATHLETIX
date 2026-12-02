"use client";
import { Moon,Sun } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import type { Locale } from "@/types";
export function LanguageSwitcher(){const{locale,setLocale}=useApp();return <label className="sr-only">Language<select aria-label="Language" value={locale} onChange={e=>setLocale(e.target.value as Locale)} className="h-9 border border-line bg-surface px-2 text-xs font-semibold text-ink"><option value="uz">UZ</option><option value="ru">RU</option><option value="en">EN</option></select></label>}
export function ThemeToggle(){const{theme,setTheme}=useApp();return <button type="button" onClick={()=>setTheme(theme==="dark"?"light":"dark")} className="grid size-9 place-items-center border border-line bg-surface transition hover:border-lime-400" aria-label="Toggle theme">{theme==="dark"?<Sun size={17}/>:<Moon size={17}/>}</button>}
