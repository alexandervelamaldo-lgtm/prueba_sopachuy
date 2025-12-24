@echo off
echo ========================================
echo Preparando Sopachuy para Despliegue
echo ========================================
echo.

echo [1/5] Verificando archivos...
if not exist ".gitignore" (
    echo ERROR: .gitignore no encontrado
    exit /b 1
)
echo OK - .gitignore existe

echo.
echo [2/5] Verificando que .env no este en git...
git check-ignore backend/.env >nul 2>&1
if %errorlevel% equ 0 (
    echo OK - .env esta ignorado
) else (
    echo ADVERTENCIA: .env podria estar en git
)

echo.
echo [3/5] Verificando dependencias del backend...
cd backend
if not exist "node_modules" (
    echo Instalando dependencias del backend...
    call npm install
)
echo OK - Dependencias del backend

echo.
echo [4/5] Verificando dependencias del frontend...
cd ..
if not exist "node_modules" (
    echo Instalando dependencias del frontend...
    call npm install
)
echo OK - Dependencias del frontend

echo.
echo [5/5] Generando build de prueba...
call npm run build
if %errorlevel% equ 0 (
    echo OK - Build exitoso
) else (
    echo ERROR: Build fallo
    exit /b 1
)

echo.
echo ========================================
echo Preparacion Completa!
echo ========================================
echo.
echo Proximos pasos:
echo 1. Sube el codigo a GitHub
echo 2. Ve a render.com y crea una cuenta
echo 3. Sigue la guia en DEPLOY_RENDER.md
echo.
echo Presiona cualquier tecla para continuar...
pause >nul
