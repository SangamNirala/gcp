import { Router } from 'express';
import { sessionController } from '../controllers/session.controller';
import { validate, startSessionSchema } from '../middleware/validation';

const router = Router();

router.post('/start', validate(startSessionSchema), sessionController.startSession);
router.post('/:sessionId/pause', sessionController.pauseSession);
router.post('/:sessionId/resume', sessionController.resumeSession);
router.post('/:sessionId/end', sessionController.endSession);
router.get('/:sessionId', sessionController.getSessionHistory);
router.get('/', sessionController.getUserSessions);

export default router;
