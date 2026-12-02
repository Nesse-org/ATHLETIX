import { afterAll, describe, expect, it } from '@jest/globals';
import request from 'supertest';
import express from 'express';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import app from '../src/app.js';
import { env } from '../src/config/env.js';
import { ROLES } from '../src/config/constants.js';
import { User } from '../src/models/index.js';
import { protect, authorize } from '../src/middleware/auth.js';
import { errorHandler } from '../src/middleware/errorHandler.js';
import { loginSchema, registerSchema } from '../src/validators/auth.validator.js';
import { AUTH_COOKIE_NAME, signToken } from '../src/utils/token.js';

const valid = { firstName: 'Jasur', lastName: 'Yuldashev', username: 'Jasur_Y', email: ' Jasur@Athletix-Test.local ', password: 'Secret123' };
const tokenCookie = (token) => `${AUTH_COOKIE_NAME}=${token}`;
const cookieOf = (res) => (res.headers['set-cookie'] || []).map((c) => c.split(';')[0]).join('; ');

// ---------------------------------------------------------------------------
// 1-qism: bazasiz testlar (har doim ishlaydi)
// ---------------------------------------------------------------------------
describe('Auth validatsiya (Zod)', () => {
  it('register: email/username normallashadi, rol default athlete, ortiqcha maydonlar tashlanadi', () => {
    const out = registerSchema.parse({ ...valid, isBanned: true, isVerifiedAccount: true });
    expect(out.email).toBe('jasur@athletix-test.local');
    expect(out.username).toBe('jasur_y');
    expect(out.role).toBe('athlete');
    expect(out.isBanned).toBeUndefined();
    expect(out.isVerifiedAccount).toBeUndefined();
  });

  it('register: admin roli, qisqa/uzun parol, noto‘g‘ri email va username rad etiladi', () => {
    const ok = (patch) => registerSchema.safeParse({ ...valid, ...patch }).success;
    expect(ok({ role: 'admin' })).toBe(false);
    expect(ok({ role: 'coach' })).toBe(true);
    expect(ok({ role: 'organization' })).toBe(true);
    expect(ok({ password: '1234567' })).toBe(false);
    expect(ok({ password: 'abcdefgh' })).toBe(false); // raqam yo'q
    expect(ok({ password: 'a1'.repeat(37) })).toBe(false); // 74 bayt
    expect(ok({ email: 'not-mail' })).toBe(false);
    expect(ok({ username: 'Bad Name!' })).toBe(false);
    expect(ok({ firstName: 'A' })).toBe(false);
  });

  it('login: email normallashadi, bo‘sh parol rad etiladi', () => {
    expect(loginSchema.parse({ email: ' A@B.UZ ', password: 'x' }).email).toBe('a@b.uz');
    expect(loginSchema.safeParse({ email: 'a@b.uz', password: '' }).success).toBe(false);
  });
});

describe('Auth endpointlari (bazaga murojaat qilmaydigan holatlar)', () => {
  it('POST /register noto‘g‘ri body → 400 VALIDATION_ERROR va maydon xatolari', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({ email: 'x', password: '1' });
    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
    expect(res.body.errors.map((e) => e.field)).toEqual(
      expect.arrayContaining(['firstName', 'lastName', 'username', 'email', 'password']),
    );
  });

  it('POST /register role=admin → 400 (admin o‘zini yarata olmaydi)', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({ ...valid, role: 'admin' });
    expect(res.status).toBe(400);
    expect(res.body.errors.map((e) => e.field)).toContain('role');
  });

  it('POST /login NoSQL injection ({ $gt: "" }) → 400', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({ email: { $gt: '' }, password: 'x' });
    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
  });

  it('GET /me cookie’siz → 401 UNAUTHORIZED', async () => {
    const res = await request(app).get('/api/v1/auth/me');
    expect(res.status).toBe(401);
    expect(res.body.code).toBe('UNAUTHORIZED');
  });

  it('GET /me: yaroqsiz, boshqa secret bilan imzolangan va "none" algoritmli token → 401 TOKEN_INVALID', async () => {
    const id = new mongoose.Types.ObjectId().toString();
    const forged = jwt.sign({ sub: id }, 'another_secret_another_secret_1234567890');
    const none = `${Buffer.from('{"alg":"none","typ":"JWT"}').toString('base64url')}.${Buffer.from(JSON.stringify({ sub: id })).toString('base64url')}.`;
    for (const t of ['garbage', forged, none]) {
      const res = await request(app).get('/api/v1/auth/me').set('Cookie', tokenCookie(t));
      expect(res.status).toBe(401);
      expect(res.body.code).toBe('TOKEN_INVALID');
    }
  });

  it('GET /me: muddati o‘tgan token → 401 TOKEN_EXPIRED', async () => {
    const expired = jwt.sign({ sub: new mongoose.Types.ObjectId().toString() }, env.JWT_SECRET, { expiresIn: -10 });
    const res = await request(app).get('/api/v1/auth/me').set('Cookie', tokenCookie(expired));
    expect(res.status).toBe(401);
    expect(res.body.code).toBe('TOKEN_EXPIRED');
  });

  it('POST /logout cookie’ni o‘chiradi', async () => {
    const res = await request(app).post('/api/v1/auth/logout');
    expect(res.status).toBe(200);
    const set = res.headers['set-cookie'].join(';');
    expect(set).toContain(`${AUTH_COOKIE_NAME}=;`);
    expect(set).toMatch(/Expires=Thu, 01 Jan 1970/);
    expect(set).toMatch(/HttpOnly/);
  });
});

describe('authorize middleware (rollar)', () => {
  const run = (mw, req) => new Promise((resolve) => mw(req, {}, (err) => resolve(err)));

  it('foydalanuvchi yo‘q → 401, rol mos kelmasa → 403, mos kelsa ruxsat', async () => {
    expect((await run(authorize('coach'), {})).statusCode).toBe(401);
    expect((await run(authorize('coach'), { user: { role: 'athlete' } })).statusCode).toBe(403);
    expect(await run(authorize('coach', 'admin'), { user: { role: 'admin' } })).toBeUndefined();
    expect(await run(authorize('coach', 'organization'), { user: { role: 'organization' } })).toBeUndefined();
  });

  it('har bir rol faqat o‘ziga ruxsat berilgan joyga kiradi', async () => {
    for (const role of Object.values(ROLES)) {
      for (const allowed of Object.values(ROLES)) {
        const err = await run(authorize(allowed), { user: { role } });
        if (role === allowed) expect(err).toBeUndefined();
        else expect(err.statusCode).toBe(403);
      }
    }
  });

  it('protect cookie’siz himoyalangan route’ni bloklaydi', async () => {
    const mini = express();
    mini.use(cookieParser());
    mini.get('/secret', protect, (_req, res) => res.json({ ok: true }));
    mini.use(errorHandler);
    const res = await request(mini).get('/secret');
    expect(res.status).toBe(401);
    expect(res.body.code).toBe('UNAUTHORIZED');
  });
});

// ---------------------------------------------------------------------------
// 2-qism: bazali testlar. FAQAT lokal yoki nomida "test" bor bazada ishlaydi (Atlas dev bazasini
// ifloslantirmaslik uchun). Aks holda o'tkazib yuboriladi.
// ---------------------------------------------------------------------------
const uri = env.MONGODB_URI;
const isSafeDb = /\/\/(127\.0\.0\.1|localhost)[:/]/.test(uri) || /\/[^/?]*test[^/?]*(\?|$)/i.test(uri);
let dbUp = false;
if (isSafeDb) {
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 2500 });
    await User.init(); // unique indekslar tayyor bo'lishini kutamiz (409 testlari uchun)
    dbUp = true;
  } catch {
    dbUp = false;
  }
}
if (!dbUp) console.warn('⚠️  Auth testlarining bazali qismi o‘tkazib yuborildi (lokal/test MongoDB topilmadi).');
const dbIt = dbUp ? it : it.skip;

const TEST_EMAIL = /@athletix-test\.local$/;
const cleanup = () => User.deleteMany({ email: TEST_EMAIL });
if (dbUp) await cleanup();
afterAll(async () => {
  if (!dbUp) return;
  await cleanup();
  await mongoose.disconnect();
});

describe('Auth oqimi (haqiqiy MongoDB)', () => {
  const body = (n, extra = {}) => ({ ...valid, username: `tst_${n}`, email: `u${n}@athletix-test.local`, ...extra });
  const post = (agent, url, data) => agent.post(url).send(data);

  dbIt('register → 201, HttpOnly cookie, parol javobda yo‘q va bazada bcrypt hash', async () => {
    const res = await post(request(app), '/api/v1/auth/register', body(1));
    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({ email: 'u1@athletix-test.local', role: 'athlete' });
    expect(res.body.user.password).toBeUndefined();
    expect(res.headers['set-cookie'].join(';')).toMatch(/HttpOnly/);
    const stored = await User.findOne({ email: 'u1@athletix-test.local' }).select('+password');
    expect(stored.password).toMatch(/^\$2[aby]\$12\$/);
  });

  dbIt('takroriy email yoki username → 409', async () => {
    await post(request(app), '/api/v1/auth/register', body(2));
    const dupEmail = await post(request(app), '/api/v1/auth/register', body(3, { email: 'u2@athletix-test.local' }));
    const dupUser = await post(request(app), '/api/v1/auth/register', body(2, { email: 'other2@athletix-test.local' }));
    expect(dupEmail.status).toBe(409);
    expect(dupUser.status).toBe(409);
  });

  dbIt('login: noto‘g‘ri parol va mavjud bo‘lmagan email bir xil 401 xabar beradi', async () => {
    await post(request(app), '/api/v1/auth/register', body(4));
    const wrong = await post(request(app), '/api/v1/auth/login', { email: 'u4@athletix-test.local', password: 'Wrong12345' });
    const none = await post(request(app), '/api/v1/auth/login', { email: 'nobody@athletix-test.local', password: 'Wrong12345' });
    expect(wrong.status).toBe(401);
    expect(none.status).toBe(401);
    expect(wrong.body.message).toBe(none.body.message);
    expect(wrong.body.code).toBe('INVALID_CREDENTIALS');
  });

  dbIt('login → me → logout → me(401)', async () => {
    const agent = request.agent(app);
    await post(request(app), '/api/v1/auth/register', body(5));
    const login = await post(agent, '/api/v1/auth/login', { email: 'U5@athletix-test.local', password: 'Secret123' });
    expect(login.status).toBe(200);
    expect(login.body.user.password).toBeUndefined();

    const me = await agent.get('/api/v1/auth/me');
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe('u5@athletix-test.local');

    expect((await post(agent, '/api/v1/auth/logout')).status).toBe(200);
    expect((await agent.get('/api/v1/auth/me')).status).toBe(401);
  });

  dbIt('bloklangan foydalanuvchi: login ham, mavjud cookie ham 403 ACCOUNT_BANNED', async () => {
    const reg = await post(request(app), '/api/v1/auth/register', body(6));
    const cookie = cookieOf(reg);
    await User.updateOne({ email: 'u6@athletix-test.local' }, { isBanned: true });

    const login = await post(request(app), '/api/v1/auth/login', { email: 'u6@athletix-test.local', password: 'Secret123' });
    expect(login.status).toBe(403);
    expect(login.body.code).toBe('ACCOUNT_BANNED');
    const me = await request(app).get('/api/v1/auth/me').set('Cookie', cookie);
    expect(me.status).toBe(403);
  });

  dbIt('o‘chirilgan foydalanuvchi tokeni → 401', async () => {
    const reg = await post(request(app), '/api/v1/auth/register', body(7));
    await User.deleteOne({ email: 'u7@athletix-test.local' });
    const me = await request(app).get('/api/v1/auth/me').set('Cookie', cookieOf(reg));
    expect(me.status).toBe(401);
  });

  dbIt('protect + authorize("admin"): athlete 403, admin 200, cookie’siz 401', async () => {
    const mini = express();
    mini.use(cookieParser());
    mini.get('/admin-only', protect, authorize(ROLES.ADMIN), (req, res) => res.json({ ok: true, id: req.user.id }));
    mini.use(errorHandler);

    const athlete = await User.create(body(8));
    const admin = await User.create({ ...body(9), role: ROLES.ADMIN }); // admin faqat to'g'ridan-to'g'ri bazada yaratiladi

    const get = (u) => request(mini).get('/admin-only').set('Cookie', tokenCookie(signToken(u.id)));
    expect((await get(athlete)).status).toBe(403);
    const ok = await get(admin);
    expect(ok.status).toBe(200);
    expect(ok.body.id).toBe(admin.id);
    expect((await request(mini).get('/admin-only')).status).toBe(401);
  });
});
