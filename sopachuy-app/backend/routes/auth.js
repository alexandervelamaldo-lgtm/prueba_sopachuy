import express from 'express';
import { login, getProfile, changePassword } from '../controllers/authController.js';
import { authenticateToken, refreshAccessToken, logout } from '../middleware/auth.js';
import { loginValidation } from '../middleware/validation.js';

const router = express.Router();

router.post('/login', loginValidation, login);
router.post('/refresh', refreshAccessToken);
router.post('/logout', authenticateToken, logout);
router.get('/profile', authenticateToken, getProfile);
router.put('/change-password', authenticateToken, changePassword);

export default router;
