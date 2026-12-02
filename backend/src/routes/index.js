import { Router } from 'express';
import { dbState } from '../config/db.js';
import authRoutes from './auth.routes.js';
import userRoutes from './user.routes.js';
import athleteRoutes from './athlete.routes.js';
import achievementRoutes from './achievement.routes.js';
import competitionRoutes from './competition.routes.js';

const router = Router();

// Server va ma'lumotlar bazasi holati
router.get('/health', (_req, res) => {
  const db = dbState();
  res.status(db === 'connected' ? 200 : 503).json({
    success: db === 'connected',
    service: 'athletix-api',
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
    database: db,
  });
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/athletes', athleteRoutes);
router.use('/achievements', achievementRoutes);
router.use('/competitions', competitionRoutes);

// Keyingi bosqichlarda modul routerlari shu yerga ulanadi:
// router.use('/users', userRoutes); ...

export default router;
