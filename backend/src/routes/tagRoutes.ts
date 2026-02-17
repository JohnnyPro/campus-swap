import { Router } from 'express';
import { searchTags } from '../controllers/tagController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.get('/search', authMiddleware, searchTags);

export default router;
