const { spawn } = require('node:child_process');
const path = require('node:path');
const { app, BrowserWindow } = require('electron');

const SERVER_URL = process.env.CRM_SERVER_URL || 'http://127.0.0.1:8080';
let backendProcess = null;

function startBackend() {
  if (process.env.CRM_SERVER_URL) {
    return;
  }

  const executable = process.platform === 'win32'
    ? path.join(app.getAppPath(), 'packaging', 'electron', 'bin', 'crm_backend.exe')
    : path.join(app.getAppPath(), 'backend', 'crm_backend');

  backendProcess = spawn(executable, [], {
    cwd: app.getAppPath(),
    windowsHide: true,
  });
}

async function waitForBackend() {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      const response = await fetch(`${SERVER_URL}/api/health`);
      if (response.ok) {
        return;
      }
    } catch {
      // The backend may still be starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error('The CRM backend did not start');
}

function createWindow() {
  const window = new BrowserWindow({
    width: 1200,
    height: 780,
    minWidth: 800,
    minHeight: 600,
    title: 'CRM Multiplataforma',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  window.loadURL(SERVER_URL);
}

app.whenReady().then(async () => {
  startBackend();
  await waitForBackend();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (backendProcess) {
    backendProcess.kill();
  }
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
