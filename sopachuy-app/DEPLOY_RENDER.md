# 🚀 Guía de Despliegue en Render

## ✅ Sí, este proyecto es perfecto para Render

Render es ideal para este proyecto porque:
- ✅ Soporta Node.js (backend)
- ✅ Soporta sitios estáticos (frontend)
- ✅ Tiene plan gratuito
- ✅ Fácil de configurar
- ✅ Soporta SQLite (con limitaciones)

---

## 📋 Preparación Previa

### 1. Subir el Proyecto a GitHub

```bash
# Inicializar git (si no lo has hecho)
git init
git add .
git commit -m "Initial commit - Sopachuy POS v1.1.0"

# Crear repositorio en GitHub y conectar
git remote add origin https://github.com/tu-usuario/sopachuy-app.git
git branch -M main
git push -u origin main
```

### 2. Crear Archivo de Build para el Backend

El backend ya está listo, pero vamos a crear un script de inicio:

```bash
# Ya tienes package.json configurado correctamente
```

---

## 🎯 Opción 1: Despliegue Completo (Recomendado)

### Backend en Render

1. **Ir a [render.com](https://render.com)** y crear cuenta
2. **New → Web Service**
3. **Conectar tu repositorio de GitHub**
4. **Configuración:**
   - **Name:** `sopachuy-backend`
   - **Root Directory:** `backend`
   - **Environment:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Plan:** Free

5. **Variables de Entorno (Environment Variables):**
   ```
   NODE_ENV=production
   PORT=3001
   JWT_SECRET=tu_secret_super_seguro_aqui_64_caracteres_minimo
   REFRESH_TOKEN_SECRET=otro_secret_diferente_64_caracteres
   JWT_EXPIRES_IN=30m
   REFRESH_TOKEN_EXPIRES_IN=7d
   CORS_ORIGIN=https://tu-frontend.onrender.com
   RATE_LIMIT_WINDOW_MS=900000
   RATE_LIMIT_MAX_REQUESTS=100
   LOGIN_RATE_LIMIT_WINDOW_MS=900000
   LOGIN_RATE_LIMIT_MAX_REQUESTS=5
   LOG_LEVEL=info
   ```

6. **Crear el servicio**

### Frontend en Render

1. **New → Static Site**
2. **Conectar el mismo repositorio**
3. **Configuración:**
   - **Name:** `sopachuy-frontend`
   - **Root Directory:** `.` (raíz)
   - **Build Command:** `npm install && npm run build`
   - **Publish Directory:** `dist`

4. **Variables de Entorno:**
   ```
   VITE_API_URL=https://sopachuy-backend.onrender.com/api
   ```

5. **Crear el sitio**

---

## 🎯 Opción 2: Backend + Frontend Juntos (Más Simple)

### Configurar para Servir Todo desde el Backend

1. **Actualizar `backend/package.json`:**

```json
{
  "scripts": {
    "check": "node check-config.js",
    "dev": "npm run check && nodemon server.js",
    "start": "npm run check && node server.js",
    "build": "cd .. && npm install && npm run build && cp -r dist backend/",
    "postinstall": "cd .. && npm install"
  }
}
```

2. **En Render:**
   - **Root Directory:** `backend`
   - **Build Command:** `npm run postinstall && npm run build`
   - **Start Command:** `npm start`

---

## ⚠️ Consideraciones Importantes

### SQLite en Render

**Problema:** Render usa almacenamiento efímero (se borra al reiniciar)

**Soluciones:**

#### Opción A: Usar Render Disk (Recomendado)
1. En tu servicio de Render, ir a **"Disks"**
2. Agregar un disco persistente:
   - **Mount Path:** `/data`
   - **Size:** 1GB (gratis)

3. Actualizar `backend/.env`:
   ```
   DB_PATH=/data/sopachuy.sqlite
   ```

#### Opción B: Migrar a PostgreSQL (Mejor para Producción)
Render ofrece PostgreSQL gratis. Necesitarías:
1. Cambiar de SQLite a PostgreSQL
2. Usar un ORM como Prisma o Sequelize
3. Migrar los datos

---

## 📝 Archivos Necesarios

### 1. Crear `render.yaml` (Opcional - Infraestructura como Código)

```yaml
services:
  - type: web
    name: sopachuy-backend
    env: node
    rootDir: backend
    buildCommand: npm install
    startCommand: npm start
    envVars:
      - key: NODE_ENV
        value: production
      - key: JWT_SECRET
        generateValue: true
      - key: REFRESH_TOKEN_SECRET
        generateValue: true
    disk:
      name: sopachuy-data
      mountPath: /data
      sizeGB: 1

  - type: web
    name: sopachuy-frontend
    env: static
    buildCommand: npm install && npm run build
    staticPublishPath: dist
    envVars:
      - key: VITE_API_URL
        value: https://sopachuy-backend.onrender.com/api
```

### 2. Actualizar `.gitignore`

Ya está configurado correctamente, pero verifica:

```
# No subir estos archivos
.env
.env.local
*.sqlite
logs/
node_modules/
dist/
```

---

## 🔧 Configuración Post-Despliegue

### 1. Verificar el Backend

```bash
curl https://sopachuy-backend.onrender.com/api/health
```

Deberías ver:
```json
{
  "status": "OK",
  "message": "Servidor Sopachuy funcionando correctamente"
}
```

### 2. Probar el Login

```bash
curl -X POST https://sopachuy-backend.onrender.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"Admin123"}'
```

### 3. Acceder al Frontend

Ir a: `https://sopachuy-frontend.onrender.com`

---

## 💰 Costos

### Plan Gratuito de Render:
- ✅ 750 horas/mes de servicio web
- ✅ 100GB de ancho de banda
- ✅ 1GB de disco persistente
- ⚠️ El servicio se duerme después de 15 min de inactividad
- ⚠️ Tarda ~30 segundos en despertar

### Plan Starter ($7/mes):
- ✅ Servicio siempre activo
- ✅ Sin tiempo de espera
- ✅ Mejor rendimiento

---

## 🚀 Pasos Rápidos (Resumen)

1. **Subir a GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Deploy to Render"
   git push origin main
   ```

2. **Crear Backend en Render:**
   - New Web Service
   - Conectar repo
   - Root: `backend`
   - Build: `npm install`
   - Start: `npm start`
   - Agregar variables de entorno
   - Agregar disco persistente (1GB)

3. **Crear Frontend en Render:**
   - New Static Site
   - Conectar repo
   - Build: `npm install && npm run build`
   - Publish: `dist`
   - Variable: `VITE_API_URL`

4. **Actualizar CORS en Backend:**
   - Agregar URL del frontend a `CORS_ORIGIN`

5. **¡Listo!** 🎉

---

## 🔒 Seguridad en Producción

Antes de desplegar, asegúrate de:

- [x] Cambiar `JWT_SECRET` y `REFRESH_TOKEN_SECRET`
- [x] Configurar `CORS_ORIGIN` con tu dominio
- [x] Establecer `NODE_ENV=production`
- [x] Cambiar contraseñas de usuarios de prueba
- [x] Revisar que `.env` no esté en git
- [x] Configurar disco persistente para SQLite

---

## 📚 Recursos

- [Documentación de Render](https://render.com/docs)
- [Render con Node.js](https://render.com/docs/deploy-node-express-app)
- [Render Static Sites](https://render.com/docs/static-sites)
- [Render Disks](https://render.com/docs/disks)

---

## 🆘 Troubleshooting

### Error: "Cannot find module"
- Verificar que `npm install` se ejecute en build command
- Verificar que todas las dependencias estén en `package.json`

### Error: "CORS policy"
- Verificar `CORS_ORIGIN` en variables de entorno
- Debe coincidir exactamente con la URL del frontend

### Base de datos se borra
- Agregar disco persistente en Render
- Actualizar `DB_PATH` a la ruta del disco

### Servicio muy lento
- Es normal en plan gratuito (se duerme)
- Considerar plan Starter ($7/mes)

---

## ✅ Checklist de Despliegue

- [ ] Código subido a GitHub
- [ ] Backend desplegado en Render
- [ ] Frontend desplegado en Render
- [ ] Variables de entorno configuradas
- [ ] Disco persistente agregado
- [ ] CORS configurado correctamente
- [ ] Secretos JWT generados
- [ ] Contraseñas de prueba cambiadas
- [ ] Health check funcionando
- [ ] Login funcionando
- [ ] Frontend conectado al backend

---

¡Tu sistema Sopachuy estará en línea y accesible desde cualquier lugar! 🌍
