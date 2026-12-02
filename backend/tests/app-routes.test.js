import { describe, expect, it } from '@jest/globals';
import request from 'supertest';
import app from '../src/app.js';
import { achievementSchema, athletesQuerySchema, changePasswordSchema, updateProfileSchema } from '../src/validators/app.validator.js';

// Bazaga murojaat qilmaydigan testlar: auth himoyasi va validatsiya
describe('Himoyalangan route’lar login talab qiladi', () => {
  const guarded = [
    ['get', '/api/v1/users/me/profile'],
    ['put', '/api/v1/users/me/profile'],
    ['put', '/api/v1/users/me/password'],
    ['get', '/api/v1/achievements/me'],
    ['post', '/api/v1/achievements'],
    ['get', '/api/v1/competitions/registrations/me'],
    ['post', '/api/v1/competitions/507f1f77bcf86cd799439011/register'],
  ];
  it.each(guarded)('%s %s → 401', async (method, url) => {
    const res = await request(app)[method](url).send({});
    expect(res.status).toBe(401);
  });
});

describe('Ommaviy route’lar validatsiyasi', () => {
  it('GET /athletes noto‘g‘ri sport → 400', async () => {
    const res = await request(app).get('/api/v1/athletes?sport=Chess');
    expect(res.status).toBe(400);
  });
  it('GET /competitions/:id noto‘g‘ri ID → 400', async () => {
    const res = await request(app).get('/api/v1/competitions/not-an-id');
    expect(res.status).toBe(400);
  });
});

describe('Zod sxemalar', () => {
  it('athletesQuery: limit 50 dan oshmaydi, standartlar qo‘yiladi', () => {
    expect(athletesQuerySchema.safeParse({ limit: '500' }).success).toBe(false);
    const ok = athletesQuerySchema.parse({});
    expect(ok.page).toBe(1);
    expect(ok.limit).toBe(12);
  });
  it('changePassword: kuchsiz parol rad etiladi', () => {
    expect(changePasswordSchema.safeParse({ currentPassword: 'x', newPassword: 'abcdefgh' }).success).toBe(false);
    expect(changePasswordSchema.safeParse({ currentPassword: 'x', newPassword: 'abcdefg1' }).success).toBe(true);
  });
  it('updateProfile: noto‘g‘ri sport va bo‘y rad etiladi, bo‘sh qiymatlar ruxsat', () => {
    expect(updateProfileSchema.safeParse({ sport: 'Chess' }).success).toBe(false);
    expect(updateProfileSchema.safeParse({ heightCm: 20 }).success).toBe(false);
    expect(updateProfileSchema.safeParse({ heightCm: '', birthDate: '' }).success).toBe(true);
  });
  it('achievement: medal default none, sana majburiy', () => {
    expect(achievementSchema.parse({ competitionName: 'Cup', date: '2025-01-01' }).medal).toBe('none');
    expect(achievementSchema.safeParse({ competitionName: 'Cup' }).success).toBe(false);
  });
});
