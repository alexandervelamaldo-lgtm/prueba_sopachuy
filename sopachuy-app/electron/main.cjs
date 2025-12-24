const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { spawn } = require('child_process');

let mainWindow;
let backendProcess;

// Iniciar el servidor backend
function startBackend() {
  // Usar el Node.js de Electron
  const nodePath = process.execPath;
  
  // Verificar si estamos en desarrollo o producción
  const isDev = process.env.NODE_ENV === 'development';
  
  let backendPath, cwd;
  
  if (isDev) {
    backendPath = path.join(__dirname, '../backend/server.js');
    cwd = path.join(__dirname, '../backend');
  } else {
    // En producción, el backend está en resources
    backendPath = path.join(process.resourcesPath, 'backend/server.js');
    cwd = path.join(process.resourcesPath, 'backend');
  }
  
  console.log('Starting backend from:', backendPath);
  console.log('Working directory:', cwd);
  
  backendProcess = spawn(nodePath, [backendPath], {
    cwd: cwd,
    env: {
      ...process.env,
      NODE_ENV: 'production',
      PORT: '3001',
      // Asegurar que encuentre node_modules
      NODE_PATH: path.join(cwd, 'node_modules')
    },
    stdio: 'inherit' // Mostrar output en consola
  });

  backendProcess.on('error', (err) => {
    console.error('Failed to start backend:', err);
  });

  backendProcess.on('close', (code) => {
    console.log(`Backend process exited with code ${code}`);
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 768,
    show: false, // No mostrar hasta que esté listo
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.cjs')
    },
    autoHideMenuBar: true,
    title: 'Sopachuy POS - Sistema de Gestión'
  });

  // Mostrar cuando esté listo para evitar flash blanco
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    mainWindow.maximize();
  });

  // Siempre cargar desde localhost (más simple y confiable)
  // El backend sirve el frontend en producción
  const isDev = process.env.NODE_ENV === 'development';
  const url = isDev ? 'http://localhost:5173' : 'http://localhost:3001';
  
  console.log('Loading from:', url);
  
  // Esperar a que el servidor esté listo antes de cargar
  const loadApp = () => {
    mainWindow.loadURL(url).catch(err => {
      console.error('Error loading URL:', err);
      // Reintentar después de 1 segundo
      setTimeout(loadApp, 1000);
    });
  };
  
  loadApp();

  // Debug: Log cuando la página carga
  mainWindow.webContents.on('did-finish-load', () => {
    console.log('Page loaded successfully');
  });

  mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription) => {
    console.error('Failed to load:', errorCode, errorDescription);
    // Reintentar
    setTimeout(loadApp, 1000);
  });
  
  if (isDev) {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Prevenir múltiples instancias
const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    // Si alguien intenta abrir otra instancia, enfocamos la ventana existente
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    // Iniciar backend
    startBackend();
    
    // Esperar un poco para que el backend inicie
    setTimeout(() => {
      createWindow();
    }, 3000);
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
}

app.on('window-all-closed', () => {
  // Cerrar el proceso del backend
  if (backendProcess) {
    backendProcess.kill();
  }
  
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  // Asegurar que el backend se cierre
  if (backendProcess) {
    backendProcess.kill();
  }
});

// IPC handlers para comunicación con el renderer
ipcMain.handle('get-app-version', () => {
  return app.getVersion();
});

ipcMain.handle('get-app-path', () => {
  return app.getAppPath();
});
