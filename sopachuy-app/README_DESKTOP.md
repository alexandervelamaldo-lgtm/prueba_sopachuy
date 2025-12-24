# 💻 Sopachuy POS - Aplicación de Escritorio

## 🚀 Inicio Rápido

### Opción 1: Build Automático (Recomendado)

```bash
# Ejecutar el script de build
build-desktop.bat
```

Esto hará todo automáticamente:
1. Instalar dependencias
2. Construir el frontend
3. Crear el ejecutable
4. Abrir la carpeta con el resultado

### Opción 2: Manual

```bash
# 1. Instalar dependencias
npm install
cd backend && npm install && cd ..

# 2. Construir frontend
npm run build

# 3. Crear ejecutable
npm run electron:build:win
```

---

## 📦 Resultado

Encontrarás en la carpeta `release/`:

- **Sopachuy-POS-1.1.0-x64.exe** - Instalador completo
- **Sopachuy-POS-1.1.0-Portable.exe** - Versión portable (sin instalación)

---

## 🎯 ¿Cuál usar?

### Instalador (NSIS)
- ✅ Para instalación permanente
- ✅ Crea acceso directo en escritorio
- ✅ Aparece en "Programas y características"
- ✅ Incluye desinstalador

### Portable
- ✅ No requiere instalación
- ✅ Ejecutar desde USB
- ✅ Perfecto para demos
- ✅ No deja rastros en el sistema

---

## 💡 Características

- 🖥️ Aplicación nativa de Windows
- 🔒 Backend integrado (no necesita servidor externo)
- 💾 Base de datos local (SQLite)
- 🚀 Rendimiento optimizado
- 📴 Funciona sin internet
- 🎨 Interfaz idéntica a la versión web

---

## 📋 Requisitos

- Windows 7 o superior (64-bit)
- 4GB RAM mínimo
- 500MB espacio en disco
- No requiere internet para funcionar

---

## 🔧 Desarrollo

### Probar en modo desarrollo

```bash
npm run electron:dev
```

Esto abrirá la aplicación con hot-reload activado.

---

## 📚 Documentación Completa

Ver **ELECTRON_DESKTOP.md** para:
- Configuración avanzada
- Personalización
- Troubleshooting
- Distribución

---

## ✅ Checklist de Build

- [ ] Node.js instalado
- [ ] Dependencias instaladas (`npm install`)
- [ ] Backend configurado (`.env`)
- [ ] Frontend construido (`npm run build`)
- [ ] Ejecutable creado (`npm run electron:build:win`)
- [ ] Probado en máquina limpia

---

## 🎉 ¡Listo!

Tu aplicación de escritorio está lista para distribuir.

**Tamaño aproximado:** ~150-200 MB  
**Tiempo de build:** 5-10 minutos  
**Plataformas:** Windows, macOS, Linux
