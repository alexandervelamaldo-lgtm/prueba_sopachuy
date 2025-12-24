import express from 'express';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getProductsByCategory
} from '../controllers/menuController.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';
import { productValidation, productIdValidation } from '../middleware/validation.js';
import { createLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.get('/', getProducts);
router.get('/category/:category', getProductsByCategory);
router.get('/:id', productIdValidation, getProductById);
router.post('/', authenticateToken, requireRole(['admin']), createLimiter, productValidation, createProduct);
router.put('/:id', authenticateToken, requireRole(['admin']), productIdValidation, productValidation, updateProduct);
router.delete('/:id', authenticateToken, requireRole(['admin']), productIdValidation, deleteProduct);

export default router;