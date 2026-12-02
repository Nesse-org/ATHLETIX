import { User } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AUTH_COOKIE_NAME, verifyToken } from '../utils/token.js';

/** Ommaviy route'larda: yaroqli cookie bo'lsa req.user qo'yadi, aks holda indamay davom etadi */
export const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = req.cookies?.[AUTH_COOKIE_NAME];
  if (token) {
    try {
      const user = await User.findById(verifyToken(token).sub);
      if (user && !user.isBanned) req.user = user;
    } catch {
      /* yaroqsiz token — mehmon sifatida davom etadi */
    }
  }
  next();
});
