// Atlas ulanishini tekshirish: npm run db:check
import mongoose from 'mongoose';
import { connectDB, disconnectDB } from '../config/db.js';
import '../models/index.js';

try {
  await connectDB();
  await mongoose.connection.db.admin().ping();
  console.log('✅ Ping muvaffaqiyatli');

  // Barcha modellarning indekslarini Atlasda yaratadi
  await Promise.all(Object.values(mongoose.models).map((m) => m.syncIndexes()));
  const names = (await mongoose.connection.db.listCollections().toArray()).map((c) => c.name).sort();
  console.log(`✅ Kolleksiyalar (${names.length}): ${names.join(', ')}`);
  await disconnectDB();
  process.exit(0);
} catch {
  process.exit(1);
}
