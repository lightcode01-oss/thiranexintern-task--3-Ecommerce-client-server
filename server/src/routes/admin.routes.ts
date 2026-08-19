import { Router } from 'express';
import { getAnalytics } from '../controllers/admin.controller';
import { authenticateToken, requireAdmin } from '../middleware/auth';

const router = Router();

router.get('/analytics', authenticateToken, requireAdmin, getAnalytics);

export default router;
