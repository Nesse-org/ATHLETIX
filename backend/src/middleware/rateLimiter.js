import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

export function createLimiter({ windowMs = 15 * 60 * 1000, limit = 300, message, skip } = {}) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skip: skip ?? (() => env.isTest),
    handler: (_req, res) =>
      res.status(429).json({
        success: false,
        code: 'RATE_LIMITED',
        message: message || 'Juda ko‘p so‘rov yuborildi. Birozdan so‘ng qayta urinib ko‘ring.',
      }),
  });
}

// Umumiy API limiti
export const globalLimiter = createLimiter({ limit: 300 });
// Login / register / forgot-password uchun qattiqroq limit (2-bosqichda ulanadi)
export const authLimiter = createLimiter({
  limit: 20,
  message: 'Autentifikatsiya urinishlari juda ko‘p. 15 daqiqadan so‘ng urinib ko‘ring.',
});
