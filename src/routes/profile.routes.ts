import { Router } from 'express';
import { profileController } from '../controllers/profile.controller';
import { validate, updatePreferencesSchema } from '../middleware/validation';

const router = Router();

router.get('/', profileController.getProfile);
router.patch('/preferences', validate(updatePreferencesSchema), profileController.updatePreferences);
router.get('/progress', profileController.getProgress);

export default router;
