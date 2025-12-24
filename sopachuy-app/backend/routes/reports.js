import express from 'express';
import { getDailyReport, getSalesReport } from '../controllers/reportController.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/daily', authenticateToken, requireRole(['admin', 'cashier']), getDailyReport);
router.get('/sales', authenticateToken, requireRole(['admin', 'cashier']), getSalesReport);

export default router;