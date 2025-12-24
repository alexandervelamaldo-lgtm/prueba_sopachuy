@echo off
echo Instalando dependencias...
call npm install
echo Instalando dependencias del backend...
cd backend
call npm install
cd ..

echo.
echo Iniciando Servidores...
echo 1. Iniciando Backend (Servidor) en una nueva ventana...
start "Sopachuy Backend" cmd /k "cd backend && npm run dev"

echo 2. Iniciando Frontend (Cliente)...
echo Abre tu navegador en la direccion que aparezca abajo (usualmente http://localhost:5173)
echo.
call npm run dev
pause
