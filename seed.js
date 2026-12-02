// Faqat DEMO musobaqalar (taqdimot uchun). Foydalanuvchi/sportchi yaratmaydi, parol yozmaydi.
// Ishlatish: npm run seed   (MONGODB_URI .env dan olinadi)
import crypto from 'node:crypto';
import { connectDB, disconnectDB } from '../config/db.js';
import { Competition, User } from '../models/index.js';
import { logger } from './logger.js';

const day = 24 * 3600 * 1000;
const at = (d) => new Date(Date.now() + d * day);

const DEMO = [
  { title: 'Central Asia Boxing Open', sport: 'Boxing', date: at(60), registrationDeadline: at(45), maxParticipants: 128, location: { country: 'Uzbekistan', city: 'Tashkent', address: 'Tashkent Sports Arena' } },
  { title: 'Silk Road Athletics Cup', sport: 'Athletics', date: at(90), registrationDeadline: at(70), maxParticipants: 240, location: { country: 'Uzbekistan', city: 'Samarkand', address: 'Samarkand Olympic Complex' } },
  { title: 'Eagle MMA Championship', sport: 'MMA', date: at(120), registrationDeadline: at(100), maxParticipants: 64, location: { country: 'Kazakhstan', city: 'Almaty', address: 'Almaty Arena' } },
  { title: 'International Open Mat', sport: 'Wrestling', date: at(-60), registrationDeadline: at(-80), maxParticipants: 96, status: 'completed', location: { country: 'Uzbekistan', city: 'Bukhara', address: 'Bukhara Sport Hall' } },
];

async function run() {
  await connectDB();
  let organizer = await User.findOne({ username: 'athletix.demo' });
  if (!organizer) {
    organizer = await User.create({
      firstName: 'ATHLETIX', lastName: 'Events', username: 'athletix.demo', email: 'events@athletix.invalid',
      role: 'organization', password: `A1${crypto.randomBytes(24).toString('hex')}`, // tasodifiy, hech kimga ma'lum emas
    });
  }
  let added = 0;
  for (const c of DEMO) {
    const exists = await Competition.exists({ title: c.title, organizer: organizer._id });
    if (exists) continue;
    // completed musobaqa sanasi o'tgan bo'lgani uchun validator tekshiruvini aylanib o'tmaymiz: sana tartibi to'g'ri
    await Competition.create({ ...c, organizer: organizer._id, description: 'Demo musobaqa (taqdimot uchun).' });
    added += 1;
  }
  logger.info(`Seed tugadi: ${added} ta yangi musobaqa qo‘shildi`);
  await disconnectDB();
}

run().catch(async (e) => { logger.error('Seed xatosi:', e.message); await disconnectDB(); process.exit(1); });
