"use client";
import Link from "next/link";import {Logo} from "@/components/ui/Logo";import {useApp} from "@/components/providers/AppProviders";
export default function NotFound(){const{t}=useApp();return <main className="grid min-h-screen place-items-center p-6"><div className="text-center"><Logo/><p className="mt-10 text-8xl font-black text-lime-400">404</p><h1 className="mt-3 text-2xl font-bold">{t("common.noResults")}</h1><Link href="/" className="btn-primary mt-7">{t("nav.home")}</Link></div></main>}
