import { describe, it, expect } from '@jest/globals';
import request from 'supertest';
import express from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import app from '../src/app.js';
import { errorHandler } from '../src/middleware/errorHandler.js';
import { sanitize } from '../src/middleware/sanitize.js';
import { validate } from '../src/middleware/validate.js';
import { createLimiter } from '../src/middleware/rateLimiter.js';
import { ApiError } from '../src/utils/ApiError.js';
import { asyncHandler } from '../src/utils/asyncHandler.js';
import * as M from '../src/models/index.js';
import { buildParticipantsKey } from '../src/models/index.js';

const oid = () => new mongoose.Types.ObjectId();
const errPaths = async (doc) => {
  try { await doc.validate(); return []; } catch (e) { return Object.keys(e.errors); }
};

describe('Server va umumiy middleware', () => {
  it('GET / ishlaydi', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('ATHLETIX API');
  });

  it('DB ulanmagan bo‘lsa /health 503 qaytaradi', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(503);
    expect(res.body.database).toBe('disconnected');
  });

  it('noma’lum yo‘nalish 404 JSON qaytaradi', async () => {
    const res = await request(app).get('/api/v1/yoq');
    expect(res.status).toBe(404);
    expect(res.body).toMatchObject({ success: false, code: 'ROUTE_NOT_FOUND' });
  });

  it('Helmet headerlari qo‘yilgan, x-powered-by yo‘q', async () => {
    const res = await request(app).get('/');
    expect(res.headers['x-powered-by']).toBeUndefined();
    expect(res.headers['x-content-type-options']).toBe('nosniff');
  });

  it('buzuq JSON 400 qaytaradi', async () => {
    const res = await request(app).post('/api/v1/health').set('Content-Type', 'application/json').send('{bad');
    expect(res.status).toBe(400);
    expect(res.body.code).toBe('INVALID_JSON');
  });

  it('CORS: ruxsat etilgan origin', async () => {
    const res = await request(app).get('/').set('Origin', 'http://localhost:3000');
    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:3000');
    expect(res.headers['access-control-allow-credentials']).toBe('true');
  });
});

describe('Error handler, validate, sanitize, rate limit', () => {
  const mini = express();
  mini.use(express.json());
  mini.use(sanitize);
  mini.get('/api-error', (_r, _s, next) => next(ApiError.forbidden('Taqiqlangan')));
  mini.get('/boom', asyncHandler(async () => { throw new Error('maxfiy ichki xato'); }));
  mini.get('/cast/:id', asyncHandler(async (req) => { await M.User.findById(req.params.id).orFail(); }));
  mini.post('/zod', validate({ body: z.object({ email: z.string().email() }) }), (req, res) => res.json(req.body));
  mini.post('/echo', (req, res) => res.json(req.body));
  mini.get('/dup', (_r, _s, next) => next(Object.assign(new Error('dup'), { code: 11000, keyValue: { email: 'a@b.c' } })));
  mini.use(errorHandler);

  it('ApiError → to‘g‘ri status', async () => {
    const res = await request(mini).get('/api-error');
    expect(res.status).toBe(403);
    expect(res.body.message).toBe('Taqiqlangan');
  });

  it('kutilmagan xato 500, lekin xabar matni ichki ma’lumotni oshkor qilmaydi', async () => {
    const res = await request(mini).get('/boom');
    expect(res.status).toBe(500);
    expect(res.body.message).toBe('Serverda ichki xato');
  });

  it('Zod validatsiya 400 + maydon xatolari', async () => {
    const res = await request(mini).post('/zod').send({ email: 'notmail' });
    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
    expect(res.body.errors[0].field).toBe('email');
    const good = await request(mini).post('/zod').send({ email: 'a@b.co' });
    expect(good.status).toBe(200);
  });

  it('duplicate key (11000) → 409', async () => {
    const res = await request(mini).get('/dup');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('DUPLICATE_KEY');
  });

  it('sanitize: $ va . kalitlari olib tashlanadi (NoSQL injection)', async () => {
    const res = await request(mini).post('/echo').send({ email: { $gt: '' }, 'a.b': 1, ok: 'yes', nested: { $ne: 1, keep: 2 } });
    expect(res.body).toEqual({ email: {}, ok: 'yes', nested: { keep: 2 } });
  });

  it('rate limiter limitdan keyin 429 qaytaradi', async () => {
    const lim = express();
    lim.use(createLimiter({ limit: 2, skip: () => false }));
    lim.get('/', (_r, res) => res.json({ ok: true }));
    expect((await request(lim).get('/')).status).toBe(200);
    expect((await request(lim).get('/')).status).toBe(200);
    const res = await request(lim).get('/');
    expect(res.status).toBe(429);
    expect(res.body.code).toBe('RATE_LIMITED');
  });
});

describe('Mongoose modellari (DBsiz validatsiya)', () => {
  it('15 ta model ro‘yxatdan o‘tgan', () => {
    const names = ['User','AthleteProfile','CoachProfile','Organization','Post','Comment','Follow','Achievement','Competition','CompetitionRegistration','Conversation','Message','Notification','CoachInvitation','RefreshToken'];
    for (const n of names) expect(mongoose.models[n]).toBeDefined();
    expect(names).toHaveLength(15);
  });

  it('User: majburiy maydonlar va format tekshiruvi', async () => {
    const bad = await errPaths(new M.User({ firstName: 'A', username: 'Bad Name!', email: 'x', password: '123' }));
    expect(bad).toEqual(expect.arrayContaining(['firstName', 'lastName', 'username', 'email', 'password']));
    const good = new M.User({ firstName: 'Jasur', lastName: 'Yuldashev', username: 'jasur_y', email: 'J@Test.com', password: 'Secret123' });
    expect(await errPaths(good)).toEqual([]);
    expect(good.email).toBe('j@test.com');
    expect(good.role).toBe('athlete');
  });

  it('User: parol bcrypt bilan hash qilinadi va JSON da chiqmaydi', async () => {
    const u = new M.User({ firstName: 'Ali', lastName: 'Valiyev', username: 'ali', email: 'a@a.uz', password: 'Secret123' });
    await u.validate();
    await new Promise((resolve, reject) => u.constructor.schema.s.hooks.execPre('save', u, [], (e) => (e ? reject(e) : resolve())));
    expect(u.password).not.toBe('Secret123');
    expect(u.password).toMatch(/^\$2[aby]\$12\$/);
    expect(await u.comparePassword('Secret123')).toBe(true);
    expect(await u.comparePassword('wrong')).toBe(false);
    expect(u.toJSON().password).toBeUndefined();
    expect(u.toJSON().id).toBeDefined();
  });

  it('User: role faqat ruxsat etilgan qiymatlar', async () => {
    const p = await errPaths(new M.User({ firstName: 'Ali', lastName: 'Valiyev', username: 'ali', email: 'a@a.uz', password: 'Secret123', role: 'hacker' }));
    expect(p).toContain('role');
  });

  it('AthleteProfile: sport enum, bo‘y chegarasi, yosh virtual', async () => {
    const p = await errPaths(new M.AthleteProfile({ user: oid(), sport: 'Chess', heightCm: 500 }));
    expect(p).toEqual(expect.arrayContaining(['sport', 'heightCm']));
    const ok = new M.AthleteProfile({ user: oid(), sport: 'Boxing', birthDate: new Date('2000-01-01') });
    expect(await errPaths(ok)).toEqual([]);
    expect(ok.age).toBeGreaterThanOrEqual(25);
  });

  it('Post: matn ham rasm ham bo‘lmasa xato; 4 tadan ortiq rasm xato', async () => {
    expect(await errPaths(new M.Post({ author: oid() }))).toContain('content');
    expect(await errPaths(new M.Post({ author: oid(), content: 'Salom' }))).toEqual([]);
    const imgs = Array.from({ length: 5 }, (_, i) => ({ url: `https://x/${i}.jpg` }));
    expect(await errPaths(new M.Post({ author: oid(), images: imgs }))).toContain('images');
  });

  it('Follow: o‘ziga obuna bo‘lib bo‘lmaydi', async () => {
    const id = oid();
    expect(await errPaths(new M.Follow({ follower: id, following: id }))).toContain('following');
    expect(await errPaths(new M.Follow({ follower: id, following: oid() }))).toEqual([]);
  });

  it('Achievement: kelajak sanasi va noto‘g‘ri medal rad etiladi', async () => {
    const future = new Date(Date.now() + 86400000 * 5);
    const p = await errPaths(new M.Achievement({ user: oid(), competitionName: 'Cup', date: future, medal: 'platinum', place: 0 }));
    expect(p).toEqual(expect.arrayContaining(['date', 'medal', 'place']));
    expect(await errPaths(new M.Achievement({ user: oid(), competitionName: 'Cup', date: new Date('2024-05-01'), medal: 'gold', place: 1 }))).toEqual([]);
  });

  it('Competition: sana mantiqi tekshiriladi, isRegistrationOpen virtual', async () => {
    const date = new Date(Date.now() + 30 * 86400000);
    const bad = new M.Competition({ title: 'Open Cup', sport: 'Judo', date, registrationDeadline: new Date(date.getTime() + 86400000), organizer: oid(), ageCategory: { min: 30, max: 18 } });
    expect(await errPaths(bad)).toEqual(expect.arrayContaining(['registrationDeadline', 'ageCategory.min']));
    const good = new M.Competition({ title: 'Open Cup', sport: 'Judo', date, registrationDeadline: new Date(date.getTime() - 86400000), organizer: oid(), maxParticipants: 1 });
    expect(await errPaths(good)).toEqual([]);
    expect(good.isRegistrationOpen).toBe(true);
    good.participantsCount = 1;
    expect(good.isRegistrationOpen).toBe(false);
  });

  it('Conversation: 2 ishtirokchi, participantsKey tartibga bog‘liq emas', async () => {
    const a = oid(), b = oid();
    const c1 = new M.Conversation({ participants: [a, b] });
    const c2 = new M.Conversation({ participants: [b, a] });
    await c1.validate(); await c2.validate();
    expect(c1.participantsKey).toBe(c2.participantsKey);
    expect(c1.participantsKey).toBe(buildParticipantsKey(a, b));
    expect(await errPaths(new M.Conversation({ participants: [a, a] }))).toContain('participants');
    expect(await errPaths(new M.Conversation({ participants: [a] }))).toContain('participants');
  });

  it('Message, Comment, Notification, CoachInvitation, CompetitionRegistration validatsiyasi', async () => {
    expect(await errPaths(new M.Message({ conversation: oid(), sender: oid(), content: '' }))).toContain('content');
    const m = new M.Message({ conversation: oid(), sender: oid(), content: 'Salom' });
    expect(m.isRead).toBe(false);
    expect(await errPaths(new M.Comment({ post: oid(), author: oid() }))).toContain('content');
    expect(await errPaths(new M.Notification({ recipient: oid(), type: 'xyz' }))).toContain('type');
    expect(await errPaths(new M.Notification({ recipient: oid(), type: 'like' }))).toEqual([]);
    const id = oid();
    expect(await errPaths(new M.CoachInvitation({ coach: id, athlete: id }))).toContain('athlete');
    expect(new M.CoachInvitation({ coach: oid(), athlete: oid() }).status).toBe('pending');
    expect(new M.CompetitionRegistration({ competition: oid(), athlete: oid() }).status).toBe('pending');
  });

  it('CoachProfile va Organization validatsiyasi', async () => {
    expect(await errPaths(new M.CoachProfile({ user: oid(), sports: ['Chess'] }))).toEqual(expect.arrayContaining(['sports.0']));
    expect(await errPaths(new M.Organization({ owner: oid() }))).toContain('name');
    expect(await errPaths(new M.Organization({ owner: oid(), name: 'Club', website: 'ftp://x' }))).toContain('website');
  });

  it('RefreshToken: majburiy maydonlar', async () => {
    expect(await errPaths(new M.RefreshToken({}))).toEqual(expect.arrayContaining(['user', 'tokenHash', 'family', 'expiresAt']));
  });

  it('muhim indekslar e’lon qilingan (unique, TTL, partial)', () => {
    const idx = (m) => mongoose.models[m].schema.indexes();
    expect(idx('Follow').some(([f, o]) => f.follower === 1 && f.following === 1 && o.unique)).toBe(true);
    expect(idx('CompetitionRegistration').some(([f, o]) => f.competition === 1 && f.athlete === 1 && o.unique)).toBe(true);
    expect(idx('CoachInvitation').some(([, o]) => o.unique && o.partialFilterExpression?.status === 'pending')).toBe(true);
    expect(idx('RefreshToken').some(([f, o]) => f.expiresAt === 1 && o.expireAfterSeconds === 0)).toBe(true);
    expect(idx('Notification').some(([f, o]) => f.createdAt === 1 && o.expireAfterSeconds > 0)).toBe(true);
    expect(idx('Post').some(([f]) => f.author === 1 && f.createdAt === -1)).toBe(true);
  });
});
