# Changelog - Sopachuy POS

## [1.1.0] - 2024-11-21

### 🔴 Mejoras Críticas de Seguridad

#### Backend
- ✅ **Variables de entorno**: Implementado sistema de configuración con `.env`
  - Creado `.env.example` con todas las variables necesarias
  - Secretos JWT y configuraciones movidas a variables de entorno
  - Base de datos configurable vía `DB_PATH`

- ✅ **Logger centralizado**: Implementado sistema de logging con Winston
  - Logs estructurados en JSON
  - Separación de logs de error y combinados
  - Logs en consola para desarrollo
  - Archivo: `backend/utils/logger.js`

- ✅ **Rate Limiting**: Protección contra ataques de fuerza bruta
  - Rate limiter general para todas las rutas API (100 req/15min)
  - Rate limiter estricto para login (5 intentos/15min)
  - Rate limiter para creación de recursos (10 req/min)
  - Archivo: `backend/middleware/rateLimiter.js`

- ✅ **Validación de entrada**: Validación robusta con express-validator
  - Validación de login con requisitos de contraseña fuerte (8+ caracteres)
  - Validación de registro con complejidad de contraseña
  - Validación de productos (nombre, precio, categoría)
  - Validación de pedidos (mesa, items, cantidades)
  - Archivo: `backend/middleware/validation.js`

- ✅ **Sistema de tokens mejorado**:
  - Access tokens con expiración corta (30 minutos por defecto)
  - Refresh tokens con expiración larga (7 días por defecto)
  - Blacklist de tokens para logout seguro
  - Endpoint `/api/auth/refresh` para renovar tokens
  - Endpoint `/api/auth/logout` para cerrar sesión
  - Archivo: `backend/middleware/auth.js`

- ✅ **CORS con whitelist**: Configuración segura de CORS
  - Origen configurable vía `CORS_ORIGIN`
  - Credentials habilitados
  - Archivo: `backend/server.js`

- ✅ **Contraseñas seguras**:
  - Longitud mínima aumentada de 4 a 8 caracteres
  - Requisito de mayúsculas, minúsculas y números
  - Validación en backend y frontend

#### Frontend
- ✅ **Manejo de errores mejorado**: Interceptor de errores en API service
  - Clase `ApiError` personalizada con status y detalles
  - Renovación automática de tokens expirados
  - Redirección a login en caso de sesión expirada
  - Archivo: `src/services/api.ts`

- ✅ **Refresh tokens**: Implementado en authService
  - Almacenamiento de access y refresh tokens
  - Renovación automática de tokens
  - Logout con revocación de tokens
  - Archivo: `src/services/authService.ts`

- ✅ **Rutas protegidas**: Componente ProtectedRoute
  - Validación de autenticación
  - Validación de roles permitidos
  - Redirección automática a login
  - Archivo: `src/components/ProtectedRoute.tsx`

### 📦 Dependencias Agregadas

#### Backend
- `dotenv` - Gestión de variables de entorno
- `express-rate-limit` - Rate limiting
- `express-validator` - Validación de entrada
- `winston` - Sistema de logging

### 🔧 Archivos Modificados

#### Backend
- `backend/server.js` - Logger, rate limiting, CORS whitelist
- `backend/middleware/auth.js` - Refresh tokens, blacklist, logout
- `backend/controllers/authController.js` - Logger, validación mejorada
- `backend/routes/auth.js` - Nuevos endpoints (refresh, logout)
- `backend/routes/menu.js` - Validaciones agregadas
- `backend/routes/orders.js` - Validaciones agregadas

#### Frontend
- `src/services/api.ts` - Manejo de errores, refresh tokens
- `src/services/authService.ts` - Refresh tokens, logout mejorado

### 📝 Archivos Nuevos

#### Backend
- `backend/.env.example` - Plantilla de variables de entorno
- `backend/utils/logger.js` - Sistema de logging
- `backend/middleware/validation.js` - Validaciones
- `backend/middleware/rateLimiter.js` - Rate limiters

#### Frontend
- `src/components/ProtectedRoute.tsx` - Componente de rutas protegidas

#### Documentación
- `CHANGELOG.md` - Este archivo

### 🔜 Próximos Pasos

#### Semana 1
- [ ] Crear archivo `.env` en backend con valores reales
- [ ] Implementar ProtectedRoute en App.tsx
- [ ] Agregar validación en formularios del frontend

#### Semana 2
- [ ] Implementar soft-delete en modelos
- [ ] Agregar auditoría de cambios
- [ ] Tests unitarios para endpoints críticos

#### Semana 3
- [ ] Docker setup
- [ ] Dashboard con datos reales
- [ ] Reportes básicos

### ⚠️ Breaking Changes

- El endpoint `/api/auth/login` ahora retorna `accessToken` y `refreshToken` en lugar de solo `token`
- Las contraseñas ahora requieren mínimo 8 caracteres con mayúsculas, minúsculas y números
- El frontend debe manejar la renovación automática de tokens

### 📚 Documentación

Para configurar el proyecto:

1. Copiar `.env.example` a `.env` en la carpeta `backend/`
2. Configurar las variables de entorno según tu ambiente
3. Instalar dependencias: `npm install` en `backend/`
4. Iniciar servidor: `npm run dev` en `backend/`

### 🔒 Notas de Seguridad

- **IMPORTANTE**: Cambiar `JWT_SECRET` y `REFRESH_TOKEN_SECRET` en producción
- **IMPORTANTE**: Configurar `CORS_ORIGIN` con el dominio real en producción
- Los logs se guardan en `backend/logs/` (no subir a git)
- La blacklist de tokens es en memoria (usar Redis en producción)
