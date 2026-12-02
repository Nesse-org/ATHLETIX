import mongoose from 'mongoose';
import { ZodError } from 'zod';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

const zodErrors = (err) =>
  err.issues.map((i) => ({ field: i.path.join('.') || 'body', message: i.message }));

/** Xatoni { status, message, code, errors } ko'rinishiga keltiradi */
function normalize(err) {
  if (err.isOperational) {
    return { status: err.statusCode, message: err.message, code: err.code, errors: err.errors };
  }
  if (err instanceof ZodError) {
    return { status: 400, message: 'Validatsiya xatosi', code: 'VALIDATION_ERROR', errors: zodErrors(err) };
  }
  if (err instanceof mongoose.Error.ValidationError) {
    const errors = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    return { status: 400, message: 'Validatsiya xatosi', code: 'VALIDATION_ERROR', errors };
  }
  if (err instanceof mongoose.Error.CastError) {
    return { status: 400, message: `Noto‘g‘ri qiymat: ${err.path}`, code: 'INVALID_ID' };
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return { status: 409, message: `Bu ${field} allaqachon band`, code: 'DUPLICATE_KEY', errors: [{ field, message: 'Allaqachon mavjud' }] };
  }
  if (err.name === 'TokenExpiredError') {
    return { status: 401, message: 'Token muddati tugagan', code: 'TOKEN_EXPIRED' };
  }
  if (err.name === 'JsonWebTokenError' || err.name === 'NotBeforeError') {
    return { status: 401, message: 'Token yaroqsiz', code: 'TOKEN_INVALID' };
  }
  if (err.type === 'entity.parse.failed') {
    return { status: 400, message: 'JSON formati noto‘g‘ri', code: 'INVALID_JSON' };
  }
  if (err.type === 'entity.too.large') {
    return { status: 413, message: 'So‘rov hajmi juda katta', code: 'PAYLOAD_TOO_LARGE' };
  }
  if (err.name === 'MulterError') {
    return { status: 400, message: `Fayl yuklashda xato: ${err.message}`, code: 'UPLOAD_ERROR' };
  }
  return { status: 500, message: 'Serverda ichki xato', code: 'INTERNAL_ERROR' };
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const { status, message, code, errors } = normalize(err);

  if (status >= 500) logger.error(`${req.method} ${req.originalUrl} →`, err.stack || err);

  res.status(status).json({
    success: false,
    message,
    ...(code && { code }),
    ...(errors && { errors }),
    ...(!env.isProd && status >= 500 && { stack: err.stack }),
  });
}
