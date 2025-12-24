import jwt from 'jsonwebtoken';
import logger from '../utils/logger.js';

const JWT_SECRET = process.env.JWT_SECRET || 'sopachuy_secret_key_2024_secure';
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET || 'sopachuy_refresh_secret_key_2024';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '30m';
const REFRESH_TOKEN_EXPIRES_IN = process.env.REFRESH_TOKEN_EXPIRES_IN || '7d';

// Blacklist de tokens (en producción usar Redis)
const tokenBlacklist = new Set();

export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Token de acceso requerido' });
  }

  // Verificar si el token está en la blacklist
  if (tokenBlacklist.has(token)) {
    logger.warn('Intento de uso de token revocado', { token: token.substring(0, 20) });
    return res.status(403).json({ error: 'Token revocado' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      logger.warn('Token inválido o expirado', { error: err.message });
      return res.status(403).json({ error: 'Token inválido o expirado' });
    }
    req.user = user;
    next();
  });
};

export const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Usuario no autenticado' });
    }

    if (!roles.includes(req.user.role)) {
      logger.warn('Acceso denegado por rol', { 
        userId: req.user.id, 
        userRole: req.user.role, 
        requiredRoles: roles 
      });
      return res.status(403).json({ error: 'No tienes permisos para esta acción' });
    }

    next();
  };
};

export const generateToken = (user) => {
  const accessToken = jwt.sign(
    { 
      id: user.id, 
      username: user.username, 
      name: user.name, 
      role: user.role 
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );

  const refreshToken = jwt.sign(
    { 
      id: user.id, 
      username: user.username 
    },
    REFRESH_TOKEN_SECRET,
    { expiresIn: REFRESH_TOKEN_EXPIRES_IN }
  );

  logger.info('Tokens generados', { userId: user.id, username: user.username });

  return { accessToken, refreshToken };
};

export const refreshAccessToken = (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(401).json({ error: 'Refresh token requerido' });
  }

  // Verificar si el refresh token está en la blacklist
  if (tokenBlacklist.has(refreshToken)) {
    logger.warn('Intento de uso de refresh token revocado');
    return res.status(403).json({ error: 'Refresh token revocado' });
  }

  jwt.verify(refreshToken, REFRESH_TOKEN_SECRET, (err, user) => {
    if (err) {
      logger.warn('Refresh token inválido', { error: err.message });
      return res.status(403).json({ error: 'Refresh token inválido' });
    }

    // Generar nuevo access token
    const accessToken = jwt.sign(
      { 
        id: user.id, 
        username: user.username 
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    logger.info('Access token renovado', { userId: user.id });

    res.json({ accessToken });
  });
};

export const revokeToken = (token) => {
  tokenBlacklist.add(token);
  logger.info('Token revocado', { token: token.substring(0, 20) });
};

export const logout = (req, res) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (token) {
    revokeToken(token);
  }

  const { refreshToken } = req.body;
  if (refreshToken) {
    revokeToken(refreshToken);
  }

  logger.info('Usuario cerró sesión', { userId: req.user?.id });
  res.json({ message: 'Sesión cerrada exitosamente' });
};