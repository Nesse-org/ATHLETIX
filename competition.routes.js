import { Router } from 'express';
import { createCompetition, getCompetition, listCompetitions, myRegistrations, registerForCompetition } from '../controllers/competition.controller.js';
import { authorize, protect } from '../middleware/auth.js';
import { optionalAuth } from '../middleware/optionalAuth.js';
import { validate } from '../middleware/validate.js';
import { competitionsQuerySchema, createCompetitionSchema, idParamSchema, registerCompetitionSchema } from '../validators/app.validator.js';

const router = Router();
router.get('/', validate({ query: competitionsQuerySchema }), listCompetitions);
router.get('/registrations/me', protect, myRegistrations); // '/:id' dan oldin bo'lishi shart
router.post('/', protect, authorize('organization', 'admin'), validate({ body: createCompetitionSchema }), createCompetition);
router.get('/:id', optionalAuth, validate({ params: idParamSchema }), getCompetition);
router.post('/:id/register', protect, authorize('athlete'), validate({ params: idParamSchema, body: registerCompetitionSchema }), registerForCompetition);
export default router;
