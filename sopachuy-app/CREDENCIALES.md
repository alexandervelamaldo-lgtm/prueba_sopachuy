# 🔑 Credenciales de Acceso - Sopachuy POS

## Usuarios de Prueba

### Administrador
- **Usuario:** `admin`
- **Contraseña:** `Admin123`
- **Rol:** Administrador (acceso completo)

### Mesero
- **Usuario:** `mozo`
- **Contraseña:** `Mozo123`
- **Rol:** Mesero (gestión de pedidos)

### Cajero
- **Usuario:** `caja`
- **Contraseña:** `Caja123`
- **Rol:** Cajero (reportes y caja)

---

## 🔒 Requisitos de Contraseña

Las contraseñas deben cumplir:
- Mínimo 8 caracteres
- Al menos 1 mayúscula
- Al menos 1 minúscula
- Al menos 1 número

---

## 🌐 URLs

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:3001/api
- **Health Check:** http://localhost:3001/api/health

---

## ⚠️ IMPORTANTE

**Antes de producción:**
1. Cambiar todas estas contraseñas
2. Eliminar o desactivar usuarios de prueba
3. Crear usuarios reales con contraseñas seguras

---

## 🧪 Probar Login

### Con curl (PowerShell):
```powershell
$body = @{
    username = "admin"
    password = "Admin123"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3001/api/auth/login" -Method POST -Body $body -ContentType "application/json"
```

### Respuesta esperada:
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "user_1",
    "username": "admin",
    "name": "Administrador",
    "role": "admin"
  }
}
```

---

## 🔄 Cambiar Contraseña

Una vez logueado, puedes cambiar tu contraseña desde:
- **Endpoint:** `PUT /api/auth/change-password`
- **Headers:** `Authorization: Bearer {accessToken}`
- **Body:**
```json
{
  "currentPassword": "Admin123",
  "newPassword": "NuevaPassword123"
}
```
