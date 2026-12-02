import { User } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AUTH_COOKIE_NAME, verifyToken } from '../utils/token.js';

const unauthorized = () => ApiError.unauthorized('Avval tizimga kiring', { code: 'UNAUTHORIZED' });

/** Cookie'dagi JWT'ni tekshiradi va req.user ni qo'yadi. Login qilmaganlar himoyalangan API'ga kira olmaydi. */
export const protect = asyncHandler(async (req, _res, next) => {
  const token = req.cookies?.[AUTH_COOKIE_NAME];
  if (!token) throw unauthorized();

  const payload = verifyToken(token); // yaroqsiz / muddati o'tgan bo'lsa errorHandler 401 qaytaradi
  const user = await User.findById(payload.sub);
  if (!user) throw unauthorized();
  if (user.isBanned) throw ApiError.forbidden('Hisobingiz bloklangan', { code: 'ACCOUNT_BANNED' });

  req.user = user;
  next();
});

/** protect'dan keyin ishlatiladi: router.get('/x', protect, authorize('coach', 'admin'), handler) */
export const authorize = (...roles) => (req, _res, next) => {
  if (!req.user) return next(unauthorized());
  if (!roles.includes(req.user.role)) {
    return next(ApiError.forbidden('Bu amal uchun ruxsat yo‘q', { code: 'FORBIDDEN' }));
  }
  return next();
};
