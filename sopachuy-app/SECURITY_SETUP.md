# 🔒 Guía de Configuración de Seguridad - Sopachuy

## Configuración Inicial

### 1. Variables de Entorno

Copia el archivo de ejemplo y configúralo:

```bash
cd backend
copy .env.example .env
```

### 2. Configurar Secretos JWT

**⚠️ CRÍTICO**: Genera secretos seguros para producción:

```bash
# En Node.js REPL o en un script
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Actualiza en `.env`:
```env
JWT_SECRET=tu_secret_generado_aqui
REFRESH_TOKEN_SECRET=otro_secret_diferente_aqui
```

### 3. Configurar CORS

En desarrollo:
```env
CORS_ORIGIN=http://localhost:5173
```

En producción:
```env
CORS_ORIGIN=https://tu-dominio.com
```

### 4. Configurar Rate Limiting

Ajusta según tus necesidades:

```env
# Rate limiter general (100 requests cada 15 minutos)
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Rate limiter de login (5 intentos cada 15 minutos)
LOGIN_RATE_LIMIT_WINDOW_MS=900000
LOGIN_RATE_LIMIT_MAX_REQUESTS=5
```

## Mejoras Implementadas

### ✅ Autenticación con Refresh Tokens

**Flujo de autenticación:**

1. Usuario hace login → recibe `accessToken` (30 min) y `refreshToken` (7 días)
2. Frontend usa `accessToken` para todas las peticiones
3. Cuando `accessToken` expira → frontend usa `refreshToken` para obtener nuevo `accessToken`
4. Si `refreshToken` expira → usuario debe hacer login nuevamente

**Endpoints:**
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Renovar access token
- `POST /api/auth/logout` - Cerrar sesión (revoca tokens)

### ✅ Rate Limiting

**Protección contra ataques:**

- **Login**: Máximo 5 intentos cada 15 minutos
- **API General**: Máximo 100 requests cada 15 minutos
- **Creación de recursos**: Máximo 10 requests por minuto

### ✅ Validación de Entrada

**Todas las entradas son validadas:**

- **Login**: Username (3+ chars), Password (8+ chars con mayúsculas, minúsculas y números)
- **Productos**: Nombre, precio, categoría válida
- **Pedidos**: Mesa, items, cantidades positivas

### ✅ Logger Centralizado

**Logs estructurados:**

```javascript
logger.info('Login exitoso', { userId, username, role });
logger.warn('Intento de login fallido', { username });
logger.error('Error en operación', { error, stack, userId });
```

**Archivos de log:**
- `backend/logs/error.log` - Solo errores
- `backend/logs/combined.log` - Todos los logs

## Uso en Frontend

### Componente ProtectedRoute

```tsx
import { ProtectedRoute } from './components/ProtectedRoute';

// Ruta protegida (solo usuarios autenticados)
<Route path="/dashboard" element={
  <ProtectedRoute>
    <Dashboard />
  </ProtectedRoute>
} />

// Ruta con roles específicos
<Route path="/admin" element={
  <ProtectedRoute allowedRoles={['admin']}>
    <AdminPanel />
  </ProtectedRoute>
} />
```

### Manejo de Errores

```typescript
import { ApiError } from './services/api';

try {
  await orderService.createOrder(orderData);
} catch (error) {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      // Sesión expirada - redirigir a login
    } else if (error.status === 403) {
      // Sin permisos
    } else if (error.status === 400) {
      // Error de validación
      console.log(error.details); // Detalles de validación
    }
  }
}
```

## Checklist de Seguridad

### Antes de Producción

- [ ] Cambiar `JWT_SECRET` y `REFRESH_TOKEN_SECRET`
- [ ] Configurar `CORS_ORIGIN` con dominio real
- [ ] Configurar `NODE_ENV=production`
- [ ] Habilitar HTTPS
- [ ] Configurar rate limiting apropiado
- [ ] Revisar logs regularmente
- [ ] Implementar backup de base de datos
- [ ] Configurar Redis para blacklist de tokens (opcional pero recomendado)

### Contraseñas

- [ ] Longitud mínima: 8 caracteres
- [ ] Requiere: mayúsculas, minúsculas, números
- [ ] Cambiar contraseñas por defecto de usuarios de prueba

### Monitoreo

- [ ] Revisar `backend/logs/error.log` regularmente
- [ ] Monitorear intentos de login fallidos
- [ ] Alertas para rate limiting excedido

## Mejoras Futuras Recomendadas

### Corto Plazo
1. **Redis para blacklist**: Usar Redis en lugar de memoria para tokens revocados
2. **2FA**: Autenticación de dos factores
3. **Password reset**: Recuperación de contraseña por email

### Mediano Plazo
4. **Auditoría completa**: Tabla de auditoría para todos los cambios
5. **Soft delete**: No eliminar registros, marcarlos como eliminados
6. **Índices de BD**: Optimizar queries con índices

### Largo Plazo
7. **WebSocket seguro**: Notificaciones en tiempo real con autenticación
8. **Encriptación de datos sensibles**: Encriptar datos en BD
9. **Compliance**: GDPR, PCI-DSS según necesidad

## Troubleshooting

### Error: "Token inválido o expirado"
- El access token expiró (normal después de 30 min)
- El frontend debería renovarlo automáticamente
- Si persiste, verificar que refresh token sea válido

### Error: "Demasiados intentos de login"
- Rate limiting activado (5 intentos en 15 min)
- Esperar 15 minutos o ajustar `LOGIN_RATE_LIMIT_MAX_REQUESTS`

### Error: "CORS policy"
- Verificar `CORS_ORIGIN` en `.env`
- Debe coincidir con el origen del frontend

## Soporte

Para más información, revisar:
- `CHANGELOG.md` - Historial de cambios
- `IMPROVEMENT_PROMPT.md` - Lista completa de mejoras
- `docs/` - Documentación técnica
