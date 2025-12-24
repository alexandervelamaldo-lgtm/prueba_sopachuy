@echo off
title Sopachuy POS - Launcher
color 0A

echo ========================================
echo    SOPACHUY POS - Sistema de Gestion
echo ========================================
echo.

REM Ir al directorio del script
cd /d "%~dp0"

REM Verificar si Node.js esta instalado
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Node.js no esta instalado
    echo Descargalo de: https://nodejs.org
    pause
    exit /b 1
)

REM Verificar si el backend ya esta corriendo
netstat -ano | findstr :3001 >nul
if %ERRORLEVEL% EQU 0 (
    echo Backend ya esta corriendo en puerto 3001...
) else (
    echo Iniciando backend...
    start "Sopachuy Backend" /MIN cmd /c "cd /d %~dp0backend && node server.js"
    echo Esperando a que el backend inicie...
    timeout /t 5 /nobreak >nul
)

echo Abriendo aplicacion...

REM Intentar Chrome primero (modo app)
where chrome >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    start chrome --app=http://localhost:3001 --window-size=1400,900 --user-data-dir="%TEMP%\sopachuy-chrome"
    goto :success
)

REM Si no hay Chrome, intentar Edge
where msedge >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    start msedge --app=http://localhost:3001 --window-size=1400,900
    goto :success
)

REM Si no hay ninguno, abrir en navegador por defecto
start http://localhost:3001

:success
echo.
echo ========================================
echo    Sopachuy POS iniciado correctamente
echo ========================================
echo.
echo La aplicacion se abrio en tu navegador
echo Puedes cerrar esta ventana.
echo.
timeout /t 3 >nul
exit
