import axios from "axios";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "", // bo'sh = shu domen (/api/... Next rewrites orqali backend'ga)
  withCredentials: true,
  timeout: 20000,
  headers: { "Content-Type": "application/json" },
});

export function apiMessage(error: unknown, fallback: string) {
  if (axios.isAxiosError(error)) return error.response?.data?.message || fallback;
  return fallback;
}

/** Backend `errors: [{field, message}]` ni { field: message } ko'rinishiga o'tkazadi */
export function apiFieldErrors(error: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (axios.isAxiosError(error)) {
    const list = error.response?.data?.errors;
    if (Array.isArray(list)) for (const e of list) if (e?.field && !out[e.field]) out[e.field] = e.message;
  }
  return out;
}

export const apiStatus = (error: unknown) => (axios.isAxiosError(error) ? error.response?.status : undefined);

// --- Yengil GET kesh: bir xil so'rov parallel/ketma-ket takrorlanmaydi (StrictMode, tez navigatsiya) ---
const cache = new Map<string, { at: number; promise: Promise<unknown> }>();

export function getCached<T>(url: string, params?: Record<string, unknown>, ttlMs = 15000): Promise<T> {
  const key = `${url}?${JSON.stringify(params ?? {})}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < ttlMs) return hit.promise as Promise<T>;
  const promise = api.get<T>(url, { params }).then((r) => r.data);
  cache.set(key, { at: Date.now(), promise });
  promise.catch(() => cache.delete(key)); // xato keshlanmaydi
  return promise;
}

/** Yozish amallaridan (profil, yutuq, ro'yxatdan o'tish) va logout'dan keyin chaqiriladi */
export const invalidateCache = () => cache.clear();
