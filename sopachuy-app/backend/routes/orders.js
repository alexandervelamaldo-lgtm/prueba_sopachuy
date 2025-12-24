import express from 'express';
import {
  getOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  getActiveOrders
} from '../controllers/orderController.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';
import { orderValidation, orderStatusValidation, orderIdValidation } from '../middleware/validation.js';
import { createLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.get('/', authenticateToken, getOrders);
router.get('/active', authenticateToken, getActiveOrders);
router.get('/:id', authenticateToken, orderIdValidation, getOrderById);
router.post('/', authenticateToken, requireRole(['admin', 'waiter', 'cashier']), createLimiter, orderValidation, createOrder);
router.put('/:id/status', authenticateToken, requireRole(['admin', 'waiter', 'cashier']), orderStatusValidation, updateOrderStatus);

export default router;
