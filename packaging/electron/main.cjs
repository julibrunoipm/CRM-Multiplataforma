const { spawn } = require('node:child_process');
const path = require('node:path');
const { app, BrowserWindow } = require('electron');

const SERVER_URL = process.env.CRM_SERVER_URL || 'http://127.0.0.1:8080';
let backendProcess = null;

const fs = require('node:fs');

function findBackendExecutable() {
  const possiblePaths = [
    path.join(app.getAppPath(), 'packaging', 'electron', 'bin', 'crm_backend.exe'),
    path.join(app.getAppPath(), 'backend', 'build', 'crm_backend.exe'),
    path.join(app.getAppPath(), 'backend', 'crm_backend'),
    path.join(process.cwd(), 'backend', 'build', 'crm_backend.exe'),
  ];

  for (const candidate of possiblePaths) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return null;
}

function startBackend() {
  if (process.env.CRM_SERVER_URL) {
    return;
  }

  const executable = findBackendExecutable();
  if (!executable) {
    console.warn('Backend binary not found. Skipping auto-spawn.');
    return;
  }

  try {
    backendProcess = spawn(executable, [], {
      cwd: app.getAppPath(),
      windowsHide: true,
    });
    backendProcess.on('error', (err) => {
      console.warn('Backend spawn non-fatal error:', err.message);
    });
  } catch (err) {
    console.warn('Could not spawn backend:', err.message);
  }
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

// Fix for Windows cache permissions
app.commandLine.appendSwitch('disable-gpu-shader-disk-cache');
app.commandLine.appendSwitch('disable-http-cache');

function createWindow() {
  const window = new BrowserWindow({
    width: 1200,
    height: 780,
    minWidth: 800,
    minHeight: 600,
    title: 'CRM Multiplataforma',
    backgroundColor: '#0f172a',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  window.loadURL(SERVER_URL).catch(() => {
    // If URL fails, load local index.html directly
    const localFile = path.join(app.getAppPath(), 'frontend', 'index.html');
    window.loadFile(localFile);
  });
}

app.whenReady().then(async () => {
  try {
    startBackend();
    await waitForBackend();
  } catch (err) {
    console.warn('Backend warning:', err.message);
  }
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
