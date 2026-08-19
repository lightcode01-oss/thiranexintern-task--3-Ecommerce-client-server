import { Router } from 'express';
import { createReview } from '../controllers/review.controller';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.post('/', authenticateToken, createReview);

export default router;
