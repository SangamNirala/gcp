import { Router } from 'express';
import { seedDatabase } from '../scripts/seed';

const router = Router();

router.post('/', async (req, res) => {
  try {
    await seedDatabase();
    res.json({
      success: true,
      message: 'Database seeded successfully',
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to seed database',
      error: error.message,
    });
  }
});

export default router;
