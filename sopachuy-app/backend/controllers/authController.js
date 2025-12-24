import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { generateToken } from '../middleware/auth.js';
import logger from '../utils/logger.js';

export const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    const user = await User.findByUsername(username);

    if (!user) {
      logger.warn('Intento de login con usuario inexistente', { username });
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    if (!user.is_active) {
      logger.warn('Intento de login con usuario inactivo', { username, userId: user.id });
      return res.status(401).json({ error: 'Usuario inactivo' });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      logger.warn('Intento de login con contraseña incorrecta', { username, userId: user.id });
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    const { accessToken, refreshToken } = generateToken(user);
    
    logger.info('Login exitoso', { userId: user.id, username: user.username, role: user.role });
    
    res.json({
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        username: user.username,
        name: user.name,
        role: user.role
      }
    });
  } catch (error) {
    logger.error('Error en login:', { error: error.message, stack: error.stack });
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const getProfile = async (req, res) => {
  try {
    res.json({
      user: {
        id: req.user.id,
        username: req.user.username,
        name: req.user.name,
        role: req.user.role
      }
    });
  } catch (error) {
    logger.error('Error obteniendo perfil:', { error: error.message, userId: req.user?.id });
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Contraseña actual y nueva son requeridas' });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ error: 'La nueva contraseña debe tener al menos 8 caracteres' });
    }

    // Validar complejidad de contraseña
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/;
    if (!passwordRegex.test(newPassword)) {
      return res.status(400).json({ 
        error: 'La contraseña debe contener al menos una mayúscula, una minúscula y un número' 
      });
    }

    const user = await User.findByIdWithPassword(userId);
    
    if (!user) {
      logger.warn('Intento de cambio de contraseña para usuario inexistente', { userId });
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      logger.warn('Intento de cambio de contraseña con contraseña actual incorrecta', { userId });
      return res.status(400).json({ error: 'La contraseña actual es incorrecta' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await User.updatePassword(userId, hashedPassword);

    logger.info('Contraseña actualizada', { userId });
    res.json({ message: 'Contraseña actualizada correctamente' });
  } catch (error) {
    logger.error('Error cambiando contraseña:', { error: error.message, userId: req.user?.id });
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};
