@echo off
echo ========================================
echo Sopachuy POS - Build Aplicacion Escritorio
echo ========================================
echo.

echo [1/6] Verificando Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js no esta instalado
    echo Descargalo de: https://nodejs.org
    pause
    exit /b 1
)
echo OK - Node.js instalado

echo.
echo [2/6] Instalando dependencias del frontend...
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Fallo la instalacion del frontend
    pause
    exit /b 1
)
echo OK - Dependencias del frontend instaladas

echo.
echo [3/6] Instalando dependencias del backend...
cd backend
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Fallo la instalacion del backend
    cd ..
    pause
    exit /b 1
)
cd ..
echo OK - Dependencias del backend instaladas

echo.
echo [4/6] Construyendo frontend...
call npm run build
if %errorlevel% neq 0 (
    echo ERROR: Fallo el build del frontend
    pause
    exit /b 1
)
echo OK - Frontend construido

echo.
echo [5/6] Creando ejecutable de Electron...
echo Esto puede tardar varios minutos...
call npm run electron:build:win
if %errorlevel% neq 0 (
    echo ERROR: Fallo la creacion del ejecutable
    pause
    exit /b 1
)
echo OK - Ejecutable creado

echo.
echo [6/6] Verificando archivos generados...
if exist "release\Sopachuy-POS-*.exe" (
    echo OK - Ejecutable encontrado en carpeta 'release'
) else (
    echo ADVERTENCIA: No se encontro el ejecutable
)

echo.
echo ========================================
echo Build Completado Exitosamente!
echo ========================================
echo.
echo El ejecutable se encuentra en:
echo   release\Sopachuy-POS-1.1.0-x64.exe
echo.
echo Puedes distribuir este archivo a tus usuarios.
echo.
echo Presiona cualquier tecla para abrir la carpeta...
pause >nul
explorer release
