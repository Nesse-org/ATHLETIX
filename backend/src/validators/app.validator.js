import { z } from 'zod';
import { EXPERIENCE_LEVELS, MEDALS, SPORTS } from '../config/constants.js';

const optStr = (max) => z.string().trim().max(max).optional();
const page = z.coerce.number().int().min(1).max(1000).default(1);
const limit = (def = 12) => z.coerce.number().int().min(1).max(50).default(def);

export const updateProfileSchema = z.object({
  firstName: z.string().trim().min(2, 'Ism kamida 2 belgi bo‘lsin').max(50).optional(),
  lastName: z.string().trim().min(2, 'Familiya kamida 2 belgi bo‘lsin').max(50).optional(),
  sport: z.enum(SPORTS, { error: 'Sport turi noto‘g‘ri' }).optional(),
  birthDate: z.union([z.literal(''), z.null(), z.coerce.date()]).optional(),
  country: optStr(80),
  city: optStr(80),
  weightCategory: optStr(40),
  heightCm: z.union([z.literal(''), z.null(), z.coerce.number().min(80, 'Bo‘y kamida 80 sm').max(260, 'Bo‘y 260 sm dan oshmasin')]).optional(),
  experienceYears: z.union([z.literal(''), z.null(), z.coerce.number().int().min(0).max(60)]).optional(),
  experienceLevel: z.enum(EXPERIENCE_LEVELS).optional(),
  bio: optStr(1000),
  teamName: optStr(100),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string({ error: 'Joriy parol majburiy' }).min(1, 'Joriy parol majburiy').max(128),
  newPassword: z
    .string({ error: 'Yangi parol majburiy' })
    .min(8, 'Parol kamida 8 belgi bo‘lsin')
    .regex(/[A-Za-z]/, 'Parolda kamida bitta harf bo‘lsin')
    .regex(/\d/, 'Parolda kamida bitta raqam bo‘lsin')
    .refine((v) => Buffer.byteLength(v) <= 72, 'Parol juda uzun (ko‘pi bilan 72 bayt)'),
});

export const athletesQuerySchema = z.object({
  q: z.string().trim().max(60).optional(),
  sport: z.enum(SPORTS).optional(),
  experienceLevel: z.enum(EXPERIENCE_LEVELS).optional(),
  location: z.string().trim().max(80).optional(),
  page,
  limit: limit(12),
});

export const usernameParamSchema = z.object({ username: z.string().trim().toLowerCase().regex(/^[a-z0-9_.]{3,30}$/) });
export const idParamSchema = z.object({ id: z.string().regex(/^[a-f\d]{24}$/i, 'Noto‘g‘ri ID') });

export const achievementSchema = z.object({
  competitionName: z.string({ error: 'Musobaqa nomi majburiy' }).trim().min(2, 'Musobaqa nomi majburiy').max(150),
  sport: z.enum(SPORTS).optional(),
  date: z.coerce.date({ error: 'Sana noto‘g‘ri' }),
  place: z.union([z.literal(''), z.null(), z.coerce.number().int().min(1).max(10000)]).optional(),
  medal: z.enum(MEDALS).default('none'),
  description: optStr(500),
});

export const competitionsQuerySchema = z.object({
  sport: z.enum(SPORTS).optional(),
  status: z.enum(['upcoming', 'completed']).default('upcoming'),
  q: z.string().trim().max(60).optional(),
  page,
  limit: limit(12),
});

export const registerCompetitionSchema = z.object({
  weightCategory: optStr(40),
  note: optStr(300),
});

export const createCompetitionSchema = z.object({
  title: z.string().trim().min(3).max(150),
  description: optStr(3000),
  sport: z.enum(SPORTS),
  date: z.coerce.date(),
  registrationDeadline: z.coerce.date(),
  maxParticipants: z.coerce.number().int().min(1).max(100000).optional(),
  location: z.object({ country: optStr(80), city: optStr(80), address: optStr(200) }).optional(),
});
