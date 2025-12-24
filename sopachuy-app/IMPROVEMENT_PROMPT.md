# Prompt de Mejora para Sopachuy - Sistema de Gestión para Churrasquería

## 📋 Resumen del Proyecto

**Sopachuy** es un sistema de gestión POS para churrasquerías con:
- Frontend: React + TypeScript + Vite + Tailwind CSS
- Backend: Node.js + Express + SQLite
- Stack: REST API + JWT Auth + PWA-ready
- Objetivo: Sistema completo para tablets/kioscos con gestión de menú, pedidos, impresión de comandas y reportes

---

## 🔍 Áreas de Mejora Identificadas

### 1. **FRONTEND - React & TypeScript**

#### Problemas a resolver:
- [ ] **Validación de formularios incompleta** en `ProductForm.tsx` y `OrderForm.tsx`
- [ ] **Manejo de errores inconsistente** entre servicios API y localStorage
- [ ] **Estado global (Context API)** sin sincronización adecuada entre pantallas
- [ ] **Tipado incompleto** en algunos componentes (revisar `types/index.d.ts`)
- [ ] **Optimización de renders** - no hay memo/useMemo donde se necesita
- [ ] **Navegación sin protección** - rutas no validadas contra roles de usuario
- [ ] **Impresión de comandas** - no maneja bien errores de ventana popup bloqueada

#### Mejoras sugeridas:
- Implementar validación robusta con `zod` o `react-hook-form`
- Agregar interceptor de errores global en `api.ts`
- Sincronizar estado entre tabs/ventanas con `useEffect` listeners
- Crear HOC para rutas protegidas (`ProtectedRoute.tsx`)
- Optimizar re-renders en listas largas
- Mejorar UX en fallida de impresión con modal de respaldo

---

### 2. **BACKEND - Node.js & Express**

#### Problemas a resolver:
- [ ] **Validación de entrada débil** en controladores (revisar `controllers/`)
- [ ] **Manejo de errores sin logger centralizado** - solo `console.error`
- [ ] **CORS configurado pero sin whitelist** - riesgo de seguridad
- [ ] **Contraseñas en claro en `database.js`** - mover a `.env`
- [ ] **Modelo de datos incompleto** - falta soft-delete, auditoría
- [ ] **Sin rate limiting** en endpoints públicos (login)
- [ ] **Transacciones de BD no usadas** - riesgo en operaciones multi-tabla
- [ ] **Sin tests unitarios/integración** en controladores

#### Mejoras sugeridas:
- Implementar validación con `joi` o `express-validator`
- Agregar logger con `winston` o `pino`
- Configurar CORS whitelist segura
- Usar `.env` para secrets + `dotenv`
- Agregar middleware de rate limiting (`express-rate-limit`)
- Implementar transacciones SQLite en operaciones críticas
- Crear suite de tests con `jest` o `vitest`

---

### 3. **AUTENTICACIÓN & SEGURIDAD**

#### Problemas a resolver:
- [ ] **JWT sin expiración clara** en token (`middleware/auth.js`)
- [ ] **Sin refresh token** - si token expira, usuario queda bloqueado
- [ ] **Contraseñas cortas permitidas** - minLength: 4 es inseguro
- [ ] **Sin protección contra brute force** en login
- [ ] **HTTPS no forzado** en producción
- [ ] **Sin validación de sesión** - token no se revoca al logout

#### Mejoras sugeridas:
- Establecer TTL corto en JWT (15-30 min) + refresh token (7 días)
- Aumentar longitud mínima de contraseña a 8+ caracteres
- Implementar `express-rate-limit` en `/api/auth/login`
- Agregar blacklist de tokens al logout
- Generar `.env.example` con variables de configuración

---

### 4. **BASE DE DATOS & MODELOS**

#### Problemas a resolver:
- [ ] **Sin migraciones** - cambios de schema requieren manejo manual
- [ ] **Campos timestamps incompletos** - falta `updated_at` en algunos modelos
- [ ] **Sin índices de BD** - queries pueden ser lentas
- [ ] **Cascada de deletes no definida** - al eliminar usuario, quedan órdenes huérfanas
- [ ] **Sin auditoría** - no se registra quién cambió qué y cuándo

#### Mejoras sugeridas:
- Crear sistema de migraciones simple o usar `better-sqlite3`
- Agregar `created_at`, `updated_at`, `deleted_at` (soft-delete) en todas las tablas
- Crear índices en `username`, `table_number`, `status`, `created_at`
- Implementar auditoría: tabla `audit_logs(id, user_id, action, table_name, record_id, old_value, new_value, timestamp)`

---

### 5. **FUNCIONALIDAD & CARACTERÍSTICAS**

#### Faltantes/Incompletos:
- [ ] **Dashboard sin datos reales** - métricas hardcodeadas en `Dashboard.tsx`
- [ ] **Reportes sin implementación** - página `Reports.tsx` vacía
- [ ] **Búsqueda de productos** sin debouncing en `MenuManagement.tsx`
- [ ] **Filtros de pedidos** sin persistencia de estado
- [ ] **Impresión térmica** - solo soporte HTML, sin ESC/POS
- [ ] **Notificaciones en tiempo real** - sin WebSocket
- [ ] **Export de reportes** - sin PDF/CSV

#### Mejoras sugeridas:
- Conectar Dashboard con datos reales de `orderService`
- Implementar Reports con gráficos (Chart.js, Recharts)
- Agregar debouncing en búsquedas con `useCallback` + `lodash.debounce`
- Guardar estado de filtros en URL query params
- Agregar soporte ESC/POS para impresoras térmicas
- Implementar WebSocket con `socket.io` para actualizaciones en vivo
- Agregar export CSV/PDF con `jspdf` + `papaparse`

---

### 6. **INFRAESTRUCTURA & DEVOPS**

#### Problemas a resolver:
- [ ] **Sin Docker** - difícil deployar en otros ambientes
- [ ] **Sin .gitignore completo** - riesgo de subir archivos sensibles
- [ ] **Sin variables de entorno** - configuración hardcodeada
- [ ] **Sin testing** - cobertura 0%
- [ ] **Sin CI/CD** - builds manuales

#### Mejoras sugeridas:
- Crear `Dockerfile` para frontend y backend
- Crear `docker-compose.yml` para dev/prod
- Completar `.gitignore` (node_modules, .env, *.sqlite, dist)
- Crear `.env.example` y documentar cada variable
- Configurar tests con GitHub Actions / GitLab CI
- Agregar `npm run lint` y `npm run type-check`

---

## 📊 Checklist de Mejoras por Prioridad

### 🔴 CRÍTICO (Hacer primero) ✅ COMPLETADO
1. [x] Mover secretos a `.env` en backend ✅
2. [x] Implementar validación de entrada en controladores ✅
3. [x] Agregar protección de rutas en frontend ✅
4. [x] Implementar rate limiting en login ✅
5. [x] Agregar logger centralizado ✅

**BONUS IMPLEMENTADO:**
- [x] Sistema de refresh tokens (access + refresh) ✅
- [x] Manejo de errores mejorado en frontend ✅
- [x] CORS con whitelist ✅
- [x] Contraseñas seguras (8+ chars con complejidad) ✅
- [x] Script de verificación de configuración ✅

### 🟡 IMPORTANTE (Hacer después)
6. [x] Mejorar manejo de errores en servicios ✅
7. [x] Implementar refresh token + JWT con expiración ✅
8. [ ] Agregar tests básicos para API crítica
9. [ ] Conectar Dashboard con datos reales
10. [ ] Agregar soft-delete en BD

### 🟢 NICE TO HAVE (Hacer si hay tiempo)
11. [ ] Docker + Docker Compose
12. [ ] WebSocket para notificaciones en tiempo real
13. [ ] Export PDF/CSV de reportes
14. [ ] ESC/POS para impresoras térmicas
15. [ ] CI/CD con GitHub Actions

---

## 🛠️ Comandos de Referencia

```bash
# Verificar tipos
npm run type-check

# Linter (si existe)
npm run lint

# Tests (una vez implementados)
npm run test

# Build para producción
npm run build

# Backend dev
cd backend && npm run dev

# Backend tests (futuro)
cd backend && npm run test
```

---

## 📁 Archivos Clave a Revisar/Mejorar

### Frontend
- `src/services/api.ts` - Interceptores de error
- `src/contexts/*.tsx` - Sincronización de estado
- `src/pages/Login.tsx` - Validación de credenciales
- `src/pages/OrderManagement.tsx` - Validación de pedidos
- `src/utils/printers.ts` - Manejo de errores en impresión

### Backend
- `backend/server.js` - Middleware de seguridad
- `backend/middleware/validation.js` - Reglas de validación
- `backend/config/database.js` - Inicialización segura
- `backend/controllers/*.js` - Lógica de negocio
- `backend/.env` - **Crear este archivo**

---

## 🚀 Próximos Pasos

1. **Esta semana:**
   - [ ] Crear `.env` en backend con variables sensibles
   - [ ] Implementar validación en `ProductForm` y `OrderForm`
   - [ ] Agregar `ProtectedRoute` en React Router

2. **Próxima semana:**
   - [ ] Logger + interceptor de errores
   - [ ] Refresh token + JWT con TTL
   - [ ] Tests básicos para endpoints críticos

3. **Dos semanas:**
   - [ ] Docker setup
   - [ ] Dashboard con datos reales
   - [ ] Reportes básicos

---

## 📞 Contacto & Dudas

Cuando implementes estas mejoras:
- Toma una mejora a la vez
- Haz commit por mejora (git history limpio)
- Prueba localmente antes de mergear
- Documenta cambios en CHANGELOG.md

¡Buena suerte! 🚀
