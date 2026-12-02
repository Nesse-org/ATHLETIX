import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import { env } from './config/env.js';
import { globalLimiter } from './middleware/rateLimiter.js';
import { sanitize } from './middleware/sanitize.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';
import routes from './routes/index.js';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  if (env.isProd) app.set('trust proxy', env.TRUST_PROXY_HOPS); // Render/Railway/Nginx orqasida to'g'ri IP uchun

  app.use(helmet());
  app.use(
    cors({
      origin(origin, cb) {
        // origin yo'q bo'lsa (Postman, curl, server-to-server) ruxsat
        if (!origin || env.clientOrigins.includes(origin)) return cb(null, true);
        return cb(new Error(`CORS: ${origin} ruxsat etilmagan`));
      },
      credentials: true, // HttpOnly refresh cookie uchun
    }),
  );

  if (!env.isTest) app.use(morgan(env.isProd ? 'combined' : 'dev'));

  app.use(express.json({ limit: '10kb' }));
  app.use(express.urlencoded({ extended: false, limit: '10kb' }));
  app.use(cookieParser());
  app.use(sanitize);
  app.use('/api', globalLimiter);

  app.use('/api/v1', routes);
  app.get('/', (_req, res) => res.json({ name: 'ATHLETIX API', version: '1.0.0', docs: '/api/v1/health' }));

  app.use(notFound);
  app.use(errorHandler);
  return app;
}

export default createApp();
