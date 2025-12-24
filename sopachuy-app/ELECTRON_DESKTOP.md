# 💻 Sopachuy POS - Versión Escritorio

## 🎯 Aplicación de Escritorio con Electron

Tu sistema Sopachuy ahora puede funcionar como una **aplicación nativa de Windows** usando Electron.

---

## ✨ Ventajas de la Versión Escritorio

1. **No necesita navegador** - Funciona como app independiente
2. **Icono en el escritorio** - Acceso directo
3. **Backend integrado** - Todo en una sola aplicación
4. **Offline-ready** - Funciona sin internet
5. **Instalador profesional** - Fácil de distribuir
6. **Auto-actualizable** - Puede actualizarse automáticamente

---

## 📦 Instalación de Dependencias

### 1. Instalar dependencias de Electron

```bash
npm install --save-dev electron electron-builder concurrently wait-on cross-env
```

O ejecuta:

```bash
npm run install-all
```

---

## 🚀 Desarrollo

### Modo Desarrollo (con Hot Reload)

```bash
npm run electron:dev
```

Esto iniciará:
1. El servidor de desarrollo de Vite (frontend)
2. El backend de Node.js
3. La ventana de Electron

---

## 📦 Crear Ejecutable

### Opción 1: Instalador Completo (Recomendado)

```bash
npm run electron:build:win
```

Esto creará:
- `Sopachuy-POS-1.1.0-x64.exe` - Instalador NSIS
- Ubicación: `release/`

### Opción 2: Versión Portable (Sin Instalación)

```bash
npm run electron:build:portable
```

Esto creará:
- `Sopachuy-POS-1.1.0-Portable.exe` - Ejecutable portable
- No requiere instalación
- Perfecto para USB o distribución rápida

### Opción 3: Build Completo (Ambos)

```bash
npm run electron:build
```

---

## 📁 Estructura de Archivos

```
sopachuy-app/
├── electron/
│   ├── main.js              ← Proceso principal de Electron
│   ├── preload.js           ← Script de precarga seguro
│   └── resources/
│       ├── icon.ico         ← Icono de Windows
│       ├── icon.icns        ← Icono de macOS
│       └── icon.png         ← Icono de Linux
├── electron-builder.json    ← Configuración del builder
├── dist/                    ← Build del frontend (generado)
├── backend/                 ← Servidor Node.js
└── release/                 ← Ejecutables generados
```

---

## 🎨 Personalización

### Cambiar el Icono

1. **Crear iconos:**
   - Windows: `icon.ico` (256x256)
   - macOS: `icon.icns`
   - Linux: `icon.png` (512x512)

2. **Colocar en:** `electron/resources/`

3. **Herramientas recomendadas:**
   - [Icon Converter](https://convertico.com/)
   - [CloudConvert](https://cloudconvert.com/png-to-ico)

### Cambiar el Nombre

Editar `electron-builder.json`:

```json
{
  "productName": "Tu Nombre Aquí",
  "appId": "com.tuempresa.tuapp"
}
```

---

## ⚙️ Configuración Avanzada

### Variables de Entorno

El backend usa las mismas variables de `.env`:

```env
NODE_ENV=production
PORT=3001
JWT_SECRET=tu_secret_aqui
# ... resto de variables
```

### Puerto del Backend

Por defecto usa el puerto `3001`. Para cambiarlo, edita `electron/main.js`:

```javascript
env: {
  ...process.env,
  PORT: '3001'  // Cambiar aquí
}
```

---

## 📦 Distribución

### Instalador NSIS (Windows)

**Características:**
- ✅ Instalación guiada
- ✅ Desinstalador incluido
- ✅ Acceso directo en escritorio
- ✅ Entrada en menú inicio
- ✅ Registro en "Programas y características"

**Tamaño aproximado:** ~150-200 MB

### Versión Portable

**Características:**
- ✅ Sin instalación
- ✅ Ejecutar desde USB
- ✅ No deja rastros en el sistema
- ✅ Perfecto para demos

**Tamaño aproximado:** ~150 MB

---

## 🔧 Scripts Disponibles

```bash
# Desarrollo
npm run electron:dev          # Modo desarrollo con hot reload

# Build
npm run electron:build        # Build completo (instalador + portable)
npm run electron:build:win    # Solo instalador Windows
npm run electron:build:portable # Solo versión portable

# Testing
npm run pack                  # Build sin comprimir (más rápido)
npm run electron              # Ejecutar sin build
```

---

## 🐛 Troubleshooting

### Error: "electron not found"

```bash
npm install electron --save-dev
```

### Error: "Cannot find module 'electron-builder'"

```bash
npm install electron-builder --save-dev
```

### El backend no inicia

1. Verificar que `backend/node_modules` exista
2. Ejecutar: `cd backend && npm install`
3. Verificar que `.env` esté configurado

### La ventana está en blanco

1. Verificar que el build del frontend exista: `npm run build`
2. Revisar la consola de Electron (F12)
3. Verificar que el backend esté corriendo

### Error de permisos en Windows

Ejecutar como administrador o desactivar antivirus temporalmente durante el build.

---

## 📊 Comparación de Versiones

| Característica | Web | Escritorio |
|----------------|-----|------------|
| Instalación | No requiere | Instalador/Portable |
| Navegador | Necesario | No necesario |
| Offline | Limitado | Completo |
| Actualizaciones | Automáticas | Manual/Auto |
| Distribución | URL | Ejecutable |
| Tamaño | ~5MB | ~150MB |
| Rendimiento | Bueno | Excelente |

---

## 🎯 Casos de Uso

### Versión Web (Render)
- ✅ Acceso desde cualquier dispositivo
- ✅ Múltiples sucursales
- ✅ Actualizaciones centralizadas
- ✅ Sin instalación

### Versión Escritorio
- ✅ Restaurante con una sola caja
- ✅ Sin conexión a internet confiable
- ✅ Máximo rendimiento
- ✅ Datos locales

### Híbrido (Recomendado)
- ✅ Escritorio en caja principal
- ✅ Web en tablets/móviles
- ✅ Sincronización cuando hay internet

---

## 🔒 Seguridad

### Datos Locales

La base de datos SQLite se guarda en:
- **Windows:** `C:\Users\[Usuario]\AppData\Roaming\sopachuy-pos\`
- **macOS:** `~/Library/Application Support/sopachuy-pos/`
- **Linux:** `~/.config/sopachuy-pos/`

### Backup Automático

Puedes configurar backups automáticos editando `electron/main.js`.

---

## 📝 Notas Importantes

1. **Primera ejecución:** Puede tardar ~30 segundos en iniciar
2. **Antivirus:** Algunos antivirus pueden bloquear el ejecutable
3. **Actualizaciones:** Debes distribuir nuevas versiones manualmente
4. **Base de datos:** Se crea automáticamente en la primera ejecución

---

## 🚀 Próximos Pasos

1. **Instalar dependencias:**
   ```bash
   npm install
   cd backend && npm install
   ```

2. **Probar en desarrollo:**
   ```bash
   npm run electron:dev
   ```

3. **Crear ejecutable:**
   ```bash
   npm run electron:build:win
   ```

4. **Distribuir:**
   - Encontrar el `.exe` en la carpeta `release/`
   - Compartir con tus usuarios
   - ¡Listo!

---

## 📞 Soporte

Si tienes problemas:
1. Revisa la sección de Troubleshooting
2. Verifica los logs en la consola de Electron
3. Asegúrate de que todas las dependencias estén instaladas

---

¡Tu sistema Sopachuy ahora es una aplicación de escritorio profesional! 🎉
