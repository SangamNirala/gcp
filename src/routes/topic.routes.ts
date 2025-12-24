import { Router } from 'express';
import { topicController } from '../controllers/topic.controller';

const router = Router();

router.get('/', topicController.listTopics);
router.get('/:topicId', topicController.getTopic);
router.get('/:topicId/prerequisites', topicController.getPrerequisites);

export default router;
