import { Router } from 'express';
import {
  getAllItems,
  getMyItems,
  getItemById,
  createItem,
  updateItem,
  deleteItem,
} from '../controllers/itemController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.get('/all', authMiddleware, getAllItems);
router.get('/my', authMiddleware, getMyItems);
router.get('/:id', authMiddleware, getItemById);
router.post('/', authMiddleware, createItem);
router.put('/:id', authMiddleware, updateItem);
router.delete('/:id', authMiddleware, deleteItem);

export default router;
