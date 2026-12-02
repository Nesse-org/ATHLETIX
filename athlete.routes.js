import { Router } from 'express';
import { getAthlete, listAthletes } from '../controllers/user.controller.js';
import { validate } from '../middleware/validate.js';
import { athletesQuerySchema, usernameParamSchema } from '../validators/app.validator.js';

const router = Router();
// Ommaviy (login shart emas): faqat ochiq maydonlar qaytadi, email yo'q
router.get('/', validate({ query: athletesQuerySchema }), listAthletes);
router.get('/:username', validate({ params: usernameParamSchema }), getAthlete);
export default router;
