import { z } from 'zod';
import { ROLES, SELF_REGISTER_ROLES } from '../config/constants.js';

const name = (label) =>
  z
    .string({ error: `${label} majburiy` })
    .trim()
    .min(2, `${label} kamida 2 belgi bo‘lsin`)
    .max(50, `${label} 50 belgidan oshmasin`);

const email = z
  .string({ error: 'Email majburiy' })
  .trim()
  .toLowerCase()
  .max(254, 'Email juda uzun')
  .email('Email formati noto‘g‘ri');

export const registerSchema = z.object({
  firstName: name('Ism'),
  lastName: name('Familiya'),
  username: z
    .string({ error: 'Username majburiy' })
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_.]{3,30}$/, 'Username 3-30 belgi: a-z, 0-9, _ va . ruxsat etiladi'),
  email,
  // bcrypt faqat birinchi 72 baytni hisobga oladi — shundan uzunini rad etamiz
  password: z
    .string({ error: 'Parol majburiy' })
    .min(8, 'Parol kamida 8 belgi bo‘lsin')
    .regex(/[A-Za-z]/, 'Parolda kamida bitta harf bo‘lsin')
    .regex(/\d/, 'Parolda kamida bitta raqam bo‘lsin')
    .refine((v) => Buffer.byteLength(v) <= 72, 'Parol juda uzun (ko‘pi bilan 72 bayt)'),
  // "admin" ro'yxatda yo'q: rad etiladi. Boshqa maydonlar (isBanned va h.k.) zod tomonidan tashlab yuboriladi.
  role: z.enum(SELF_REGISTER_ROLES, { error: 'Rol athlete, coach yoki organization bo‘lishi kerak' }).default(ROLES.ATHLETE),
});

export const loginSchema = z.object({
  email,
  password: z.string({ error: 'Parol majburiy' }).min(1, 'Parol majburiy').max(128, 'Parol juda uzun'),
});
