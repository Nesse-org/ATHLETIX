import 'dotenv/config';
import { z } from 'zod';

// Test muhitida .env talab qilinmasligi uchun xavfsiz test qiymatlari
if (process.env.NODE_ENV === 'test') {
  process.env.MONGODB_URI ??= 'mongodb://127.0.0.1:27017/athletix_test';
  process.env.JWT_SECRET ??= 'test_jwt_secret_test_jwt_secret_1234567890';
}

// Hozircha faqat 4 ta o'zgaruvchi: PORT, CLIENT_URL, MONGODB_URI, JWT_SECRET
// (NODE_ENV — Node/Jest o'zi qo'yadigan standart o'zgaruvchi, .env da shart emas)
const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  CLIENT_URL: z.string().min(1).default('http://localhost:3000'),
  // Production'da backend oldidagi proksilar soni (Render=1; Vercel rewrites + Render=2). To'g'ri IP uchun rate-limit kerak.
  TRUST_PROXY_HOPS: z.coerce.number().int().min(0).max(5).default(1),

  MONGODB_URI: z
    .string({ error: 'MONGODB_URI .env faylida ko‘rsatilmagan' })
    .regex(/^mongodb(\+srv)?:\/\//, 'MONGODB_URI "mongodb://" yoki "mongodb+srv://" bilan boshlanishi kerak'),

  JWT_SECRET: z
    .string({ error: 'JWT_SECRET .env faylida ko‘rsatilmagan' })
    .min(32, 'JWT_SECRET kamida 32 belgi bo‘lishi kerak'),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  const lines = parsed.error.issues.map((i) => `  - ${i.path.join('.') || 'env'}: ${i.message}`);
  console.error(`\n❌ .env sozlamalarida xato:\n${lines.join('\n')}\n   .env.example faylidan nusxa oling.\n`);
  process.exit(1);
}

const e = parsed.data;

if (e.NODE_ENV === 'production' && e.JWT_SECRET.startsWith('change_me')) {
  console.error('\n❌ Production uchun JWT_SECRET ni o‘zgartiring (tasodifiy, kamida 32 belgi).\n');
  process.exit(1);
}

export const env = Object.freeze({
  ...e,
  isProd: e.NODE_ENV === 'production',
  isTest: e.NODE_ENV === 'test',
  clientOrigins: e.CLIENT_URL.split(',').map((s) => s.trim()).filter(Boolean),
});
