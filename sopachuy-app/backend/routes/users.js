import express from 'express';
import {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser
} from '../controllers/userController.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';
import { validateUser } from '../middleware/validation.js';

const router = express.Router();

router.get('/', authenticateToken, requireRole(['admin']), getUsers);
router.get('/:id', authenticateToken, requireRole(['admin']), getUserById);
router.post('/', authenticateToken, requireRole(['admin']), validateUser, createUser);
router.put('/:id', authenticateToken, requireRole(['admin']), validateUser, updateUser);
router.delete('/:id', authenticateToken, requireRole(['admin']), deleteUser);

export default router;