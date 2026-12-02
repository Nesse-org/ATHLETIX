import { ApiError } from '../utils/ApiError.js';

export const notFound = (req, _res, next) =>
  next(ApiError.notFound(`Yo‘nalish topilmadi: ${req.method} ${req.originalUrl}`, { code: 'ROUTE_NOT_FOUND' }));
