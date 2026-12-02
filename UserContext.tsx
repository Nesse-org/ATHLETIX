"use client";
import { createContext, useContext } from "react";
import type { User } from "@/types";

interface UserContextValue { user: User; setUser: (u: User) => void }
export const UserContext = createContext<UserContextValue | null>(null);

/** Faqat himoyalangan (app) sahifalarida ishlatiladi: AppShell foydalanuvchi yuklangandan keyingina children'ni chizadi */
export function useUser() {
  const v = useContext(UserContext);
  if (!v) throw new Error("useUser must be used inside AppShell");
  return v;
}
