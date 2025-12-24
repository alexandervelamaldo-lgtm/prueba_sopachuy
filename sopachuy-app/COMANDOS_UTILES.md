# 🛠️ Comandos Útiles - Sopachuy POS

## 📋 Referencia Rápida de Comandos

---

## Backend

### Configuración Inicial

```bash
# Ir a la carpeta backend
cd backend

# Copiar archivo de configuración
copy .env.example .env

# Instalar dependencias (si es necesario)
npm install

# Verificar configuración
npm run check
```

### Desarrollo

```bash
# Iniciar servidor en modo desarrollo (con nodemon)
npm run dev

# Iniciar servidor en modo producción
npm start

# Solo verificar configuración
npm run check
```

### Generar Secretos Seguros

```bash
# Generar un secret aleatorio
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# Generar múltiples secrets
node -e "console.log('JWT_SECRET=' + require('crypto').randomBytes(64).toString('hex')); console.log('REFRESH_TOKEN_SECRET=' + require('crypto').randomBytes(64).toString('hex'))"
```

### Ver Logs

```bash
# Ver logs de error
type logs\error.log

# Ver todos los logs
type logs\combined.log

# Ver logs en tiempo real (PowerShell)
Get-Content logs\combined.log -Wait -Tail 50

# Limpiar logs
del logs\*.log
```

---

## Frontend

### Desarrollo

```bash
# Ir a la carpeta raíz
cd sopachuy-app

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev

# Build para producción
npm run build

# Preview del build
npm run preview
```

### Linting y Type Checking

```bash
# Verificar tipos TypeScript
npx tsc --noEmit

# Lint (si está configurado)
npm run lint
```

---

## Base de Datos

### Backup

```bash
# Crear backup de la base de datos
copy sopachuy.sqlite sopachuy_backup_%date:~-4,4%%date:~-10,2%%date:~-7,2%.sqlite

# Restaurar backup
copy sopachuy_backup_20241121.sqlite sopachuy.sqlite
```

### Resetear Base de Datos

```bash
# Eliminar base de datos (se recreará al iniciar)
del sopachuy.sqlite

# Iniciar servidor para recrear BD
cd backend
npm run dev
```

---

## Git

### Commits Recomendados

```bash
# Commit de configuración inicial
git add backend/.env.example backend/check-config.js
git commit -m "feat: agregar configuración de variables de entorno"

# Commit de mejoras de seguridad
git add backend/middleware/ backend/utils/
git commit -m "feat: implementar validación, rate limiting y logger"

# Commit de refresh tokens
git add backend/middleware/auth.js backend/routes/auth.js
git commit -m "feat: implementar sistema de refresh tokens"

# Commit de frontend
git add src/components/ProtectedRoute.tsx src/services/
git commit -m "feat: agregar ProtectedRoute y mejorar manejo de errores"

# Commit de documentación
git add *.md
git commit -m "docs: agregar documentación de mejoras de seguridad"
```

### Ignorar Archivos Sensibles

```bash
# Verificar que .env no esté en git
git status

# Si .env aparece, agregarlo a .gitignore
echo backend/.env >> .gitignore
git add .gitignore
git commit -m "chore: actualizar .gitignore"
```

---

## Testing

### Probar Endpoints con curl

```bash
# Login
curl -X POST http://localhost:3001/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"username\":\"admin\",\"password\":\"admin123\"}"

# Obtener perfil (reemplazar TOKEN)
curl http://localhost:3001/api/auth/profile ^
  -H "Authorization: Bearer TOKEN"

# Refresh token (reemplazar REFRESH_TOKEN)
curl -X POST http://localhost:3001/api/auth/refresh ^
  -H "Content-Type: application/json" ^
  -d "{\"refreshToken\":\"REFRESH_TOKEN\"}"

# Crear producto (reemplazar TOKEN)
curl -X POST http://localhost:3001/api/menu ^
  -H "Authorization: Bearer TOKEN" ^
  -H "Content-Type: application/json" ^
  -d "{\"name\":\"Test\",\"price\":10,\"category\":\"plato\"}"
```

### Probar Rate Limiting

```bash
# Intentar login 6 veces seguidas (debería bloquear en el 6to)
for /L %i in (1,1,6) do curl -X POST http://localhost:3001/api/auth/login -H "Content-Type: application/json" -d "{\"username\":\"test\",\"password\":\"test\"}"
```

---

## Monitoreo

### Ver Procesos

```bash
# Ver procesos de Node.js
tasklist | findstr node

# Matar proceso por PID
taskkill /PID 1234 /F

# Matar todos los procesos de Node.js
taskkill /IM node.exe /F
```

### Ver Puertos en Uso

```bash
# Ver qué está usando el puerto 3001
netstat -ano | findstr :3001

# Ver qué está usando el puerto 5173
netstat -ano | findstr :5173
```

---

## Producción

### Build Completo

```bash
# Frontend
npm run build

# Copiar build al backend
xcopy /E /I dist backend\dist

# Iniciar backend (sirve el frontend también)
cd backend
set NODE_ENV=production
npm start
```

### Variables de Entorno para Producción

```bash
# Crear .env de producción
copy backend\.env.example backend\.env.production

# Editar .env.production con valores de producción
# Luego iniciar con:
set NODE_ENV=production
npm start
```

---

## Troubleshooting

### Error: Puerto en Uso

```bash
# Encontrar proceso usando el puerto
netstat -ano | findstr :3001

# Matar el proceso (reemplazar PID)
taskkill /PID 1234 /F
```

### Error: Módulos no Encontrados

```bash
# Limpiar node_modules y reinstalar
rmdir /S /Q node_modules
del package-lock.json
npm install
```

### Error: Base de Datos Bloqueada

```bash
# Cerrar todos los procesos de Node.js
taskkill /IM node.exe /F

# Eliminar archivo de lock (si existe)
del sopachuy.sqlite-journal
```

### Error: CORS

```bash
# Verificar CORS_ORIGIN en .env
type backend\.env | findstr CORS_ORIGIN

# Debe coincidir con el origen del frontend
# Desarrollo: http://localhost:5173
# Producción: https://tu-dominio.com
```

---

## Mantenimiento

### Limpiar Logs Antiguos

```bash
# Eliminar logs de más de 30 días (PowerShell)
Get-ChildItem backend\logs\*.log | Where-Object {$_.LastWriteTime -lt (Get-Date).AddDays(-30)} | Remove-Item
```

### Actualizar Dependencias

```bash
# Ver dependencias desactualizadas
npm outdated

# Actualizar dependencias menores
npm update

# Actualizar dependencias mayores (con cuidado)
npm install package@latest
```

### Backup Automático

```bash
# Crear script de backup (backup.bat)
@echo off
set BACKUP_DIR=backups
set DATE=%date:~-4,4%%date:~-10,2%%date:~-7,2%
if not exist %BACKUP_DIR% mkdir %BACKUP_DIR%
copy sopachuy.sqlite %BACKUP_DIR%\sopachuy_%DATE%.sqlite
echo Backup creado: %BACKUP_DIR%\sopachuy_%DATE%.sqlite

# Ejecutar backup
backup.bat
```

---

## Desarrollo

### Crear Nueva Migración (Manual)

```bash
# Crear archivo de migración
echo -- Migration: Add column > backend\migrations\001_add_column.sql

# Editar el archivo SQL
notepad backend\migrations\001_add_column.sql
```

### Generar Hash de Contraseña

```bash
# Usando Node.js
node -e "const bcrypt = require('bcryptjs'); bcrypt.hash('mipassword', 10, (err, hash) => console.log(hash));"
```

---

## Shortcuts Útiles

```bash
# Iniciar todo (frontend + backend)
# Crear start_all.bat:
@echo off
start cmd /k "cd backend && npm run dev"
start cmd /k "npm run dev"

# Detener todo
taskkill /IM node.exe /F

# Ver logs en tiempo real
start cmd /k "cd backend && type logs\combined.log"
```

---

## Verificación de Seguridad

### Checklist Rápido

```bash
# 1. Verificar que .env no esté en git
git ls-files | findstr .env

# 2. Verificar secretos no por defecto
type backend\.env | findstr JWT_SECRET

# 3. Verificar CORS configurado
type backend\.env | findstr CORS_ORIGIN

# 4. Verificar logs funcionando
dir backend\logs

# 5. Probar rate limiting
# (intentar login 6 veces)
```

---

## Comandos de Emergencia

```bash
# Resetear todo
taskkill /IM node.exe /F
rmdir /S /Q node_modules
rmdir /S /Q backend\node_modules
del package-lock.json
del backend\package-lock.json
npm install
cd backend && npm install

# Restaurar a estado limpio
git reset --hard HEAD
git clean -fd
npm install
cd backend && npm install
```

---

## 📚 Más Información

- **Configuración**: Ver `SECURITY_SETUP.md`
- **Inicio Rápido**: Ver `QUICK_START_MEJORAS.md`
- **Integración**: Ver `INTEGRACION_FRONTEND.md`
- **Cambios**: Ver `CHANGELOG.md`
