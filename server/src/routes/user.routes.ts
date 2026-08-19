import { Router } from 'express';
import {
  updateProfile,
  getAllUsers,
  updateUserRoleOrStatus,
} from '../controllers/user.controller';
import { authenticateToken, requireAdmin } from '../middleware/auth';

const router = Router();

router.use(authenticateToken);

router.put('/me', updateProfile);

// Admin user management routes
router.get('/', requireAdmin, getAllUsers);
router.patch('/:id/role', requireAdmin, updateUserRoleOrStatus);

export default router;
