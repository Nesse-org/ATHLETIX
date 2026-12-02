import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

mongoose.set('strictQuery', true);

let listenersAttached = false;

function attachListeners() {
  if (listenersAttached) return;
  listenersAttached = true;
  mongoose.connection.on('disconnected', () => logger.warn('MongoDB uzildi'));
  mongoose.connection.on('reconnected', () => logger.info('MongoDB qayta ulandi'));
  mongoose.connection.on('error', (err) => logger.error('MongoDB xatosi:', err.message));
}

/** Atlas xatolariga tushunarli maslahat beradi */
export function explainMongoError(err) {
  const msg = String(err?.message || '');
  if (/bad auth|authentication failed/i.test(msg)) {
    return 'Login/parol noto‘g‘ri. Atlas → Database Access da user parolini tekshiring (maxsus belgilar URL-encode qilinishi kerak, masalan @ → %40).';
  }
  if (/ENOTFOUND|querySrv|ECONNREFUSED/i.test(msg)) {
    return 'Klaster manzili topilmadi yoki internet yo‘q. MONGODB_URI dagi klaster nomini tekshiring.';
  }
  if (/Could not connect to any servers|whitelist|IP/i.test(msg)) {
    return 'IP ruxsat etilmagan bo‘lishi mumkin. Atlas → Network Access → "Add IP Address" (yoki "Allow access from anywhere" faqat o‘quv/test uchun).';
  }
  if (/timed out|ETIMEDOUT/i.test(msg)) {
    return 'Ulanish vaqti tugadi. Tarmoq/VPN/firewall (27017 port) ni tekshiring.';
  }
  return null;
}

export async function connectDB() {
  attachListeners();
  try {
    await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
      maxPoolSize: 20,
    });
    const { host, name } = mongoose.connection;
    logger.info(`MongoDB ulandi: ${host} / ${name}`);
    return mongoose.connection;
  } catch (err) {
    logger.error('MongoDB ulanishida xato:', err.message);
    const hint = explainMongoError(err);
    if (hint) logger.warn(`Maslahat: ${hint}`);
    throw err;
  }
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
}

export const dbState = () =>
  ({ 0: 'disconnected', 1: 'connected', 2: 'connecting', 3: 'disconnecting' })[mongoose.connection.readyState];
