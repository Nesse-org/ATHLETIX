import type { Metadata } from "next";
import "./globals.css";
import { AppProviders } from "@/components/providers/AppProviders";

export const metadata:Metadata={title:{default:"ATHLETIX — Sports Network",template:"%s | ATHLETIX"},description:"The professional network for athletes, coaches, and sports organizations."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="uz" className="dark" suppressHydrationWarning><body className="min-h-screen antialiased"><AppProviders>{children}</AppProviders></body></html>}
