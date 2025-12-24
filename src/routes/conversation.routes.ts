import { Router } from 'express';
import { conversationController } from '../controllers/conversation.controller';
import { validate, messageSchema, feedbackSchema } from '../middleware/validation';

const router = Router();

router.post('/message', validate(messageSchema), conversationController.sendMessage);
router.post('/stream', validate(messageSchema), conversationController.streamMessage);
router.post('/feedback', validate(feedbackSchema), conversationController.submitFeedback);

export default router;
