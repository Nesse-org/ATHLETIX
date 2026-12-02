import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

// Bitta JWT (refresh token yo'q). Token HttpOnly cookie'da saqlanadi — JS undan o'qiy olmaydi.
export const AUTH_COOKIE_NAME = 'athletix_token';
const EXPIRES_IN_DAYS = 7;

// Tokenda faqat foydalanuvchi ID'si; rol va ban holati har so'rovda bazadan olinadi.
export const signToken = (userId) =>
  jwt.sign({ sub: String(userId) }, env.JWT_SECRET, { algorithm: 'HS256', expiresIn: `${EXPIRES_IN_DAYS}d` });

export const verifyToken = (token) => jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });

// HttpOnly, SameSite=Lax, production'da Secure
const baseOptions = () => ({ httpOnly: true, sameSite: 'lax', secure: env.isProd, path: '/' });

export const setAuthCookie = (res, token) =>
  res.cookie(AUTH_COOKIE_NAME, token, { ...baseOptions(), maxAge: EXPIRES_IN_DAYS * 24 * 60 * 60 * 1000 });

// clearCookie'da maxAge berilmaydi (u expires'ni bekor qilib yuboradi)
export const clearAuthCookie = (res) => res.clearCookie(AUTH_COOKIE_NAME, baseOptions());
