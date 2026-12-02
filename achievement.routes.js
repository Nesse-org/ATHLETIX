import { Router } from 'express';
import { createOne, listMine, removeOne } from '../controllers/achievement.controller.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { achievementSchema, idParamSchema } from '../validators/app.validator.js';

const router = Router();
router.use(protect);
router.get('/me', listMine);
router.post('/', validate({ body: achievementSchema }), createOne);
router.delete('/:id', validate({ params: idParamSchema }), removeOne);
export default router;
