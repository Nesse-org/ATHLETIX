import { Router } from 'express';
import { changePassword, getMyProfile, updateMyProfile } from '../controllers/user.controller.js';
import { protect } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import { validate } from '../middleware/validate.js';
import { changePasswordSchema, updateProfileSchema } from '../validators/app.validator.js';

const router = Router();
router.use(protect);
router.get('/me/profile', getMyProfile);
router.put('/me/profile', validate({ body: updateProfileSchema }), updateMyProfile);
router.put('/me/password', authLimiter, validate({ body: changePasswordSchema }), changePassword);
export default router;
