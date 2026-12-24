import { app, BrowserWindow, dialog, ipcMain, Menu, powerMonitor, screen, Tray, utilityProcess } from 'electron';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { appIcon } from './icon';
import { Settings, shouldShow, Trigger } from './schedule';

const root = join(__dirname, '../../..');
const envFile = join(root, '.env');
if (existsSync(envFile)) process.loadEnvFile(envFile);
const base = `http://127.0.0.1:${process.env.PORT ?? 47831}`;

const POPUP_WIDTH = 340;
const MARGIN = 12;

let mainWindow: BrowserWindow | null = null;
let popup: BrowserWindow | null = null;
let tray: Tray;
let quitting = false;
let lastShown = Date.now();
let ready: Promise<void>;

async function healthy() {
  try {
    const response = await fetch(`${base}/api/health`);
    return ((await response.json()) as { app?: string }).app === 'to-do-app';
  } catch {
    return false;
  }
}

/** Starts the API unless one is already running, and waits for it (PostgreSQL may still be booting). */
async function startApi() {
  if (await healthy()) return;
  let exited = false;
  let log = '';
  const api = utilityProcess.fork(join(root, 'apps/api/dist/main.js'), [], { stdio: 'pipe' });
  api.stderr?.on('data', (chunk) => (log = (log + chunk).slice(-1500)));
  api.stdout?.resume();
  api.on('exit', () => (exited = true));

  for (let attempt = 0; attempt < 180 && !exited; attempt++) {
    if (await healthy()) return;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(log || 'The API did not start in time.');
}

async function settings(): Promise<Settings> {
  return (await fetch(`${base}/api/settings`)).json() as Promise<Settings>;
}

function createWindow(options: Electron.BrowserWindowConstructorOptions) {
  const window = new BrowserWindow({
    show: false,
    backgroundColor: '#101114',
    icon: appIcon(64),
    ...options,
    webPreferences: { preload: join(__dirname, 'preload.js') },
  });
  window.removeMenu();
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  window.webContents.on('will-navigate', (event) => event.preventDefault());
  return window;
}

function openMain() {
  if (!mainWindow) {
    mainWindow = createWindow({ width: 820, height: 720, minWidth: 560, minHeight: 420, title: 'To-Do' });
    mainWindow.once('ready-to-show', () => mainWindow?.show());
    mainWindow.on('close', (event) => {
      if (quitting) return;
      event.preventDefault();
      mainWindow?.hide();
    });
    void mainWindow.loadURL(base);
    return;
  }
  mainWindow.show();
  mainWindow.focus();
}

function showPopup() {
  lastShown = Date.now();
  popup?.destroy();
  const window = createWindow({
    width: POPUP_WIDTH,
    height: 200,
    useContentSize: true,
    frame: false,
    resizable: false,
    maximizable: false,
    minimizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
  });
  popup = window;
  window.on('closed', () => {
    if (popup === window) popup = null;
  });
  void window.loadURL(`${base}/#popup`);
}

async function trigger(kind: Trigger) {
  await ready;
  // An interval popup that is still waiting for "Noted" is left alone.
  if (kind === 'interval' && popup) return;
  if (shouldShow(kind, await settings(), lastShown, Date.now())) showPopup();
}

async function applySettings() {
  const { startWithWindows } = await settings();
  app.setLoginItemSettings({
    openAtLogin: startWithWindows,
    path: process.execPath,
    args: [`"${app.getAppPath()}"`, '--autostart'],
  });
}

const report = (error: unknown) => console.error(error);

ipcMain.on('noted', () => popup?.close());
ipcMain.on('resize-popup', (_event, height: unknown) => {
  if (!popup || typeof height !== 'number') return;
  const area = screen.getPrimaryDisplay().workArea;
  const h = Math.min(Math.max(Math.ceil(height), 80), area.height - MARGIN * 2);
  popup.setContentSize(POPUP_WIDTH, h);
  popup.setPosition(area.x + area.width - POPUP_WIDTH - MARGIN, area.y + area.height - h - MARGIN);
  // Appear without taking the keyboard away from whatever is being typed.
  popup.showInactive();
});
ipcMain.on('settings-changed', () => void applySettings().catch(report));

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => void ready.then(openMain));
  app.on('before-quit', () => (quitting = true));
  app.on('window-all-closed', () => {});

  ready = app.whenReady().then(async () => {
    app.setAppUserModelId('com.backendchris.todo');
    tray = new Tray(appIcon());
    tray.setToolTip('To-Do');
    tray.setContextMenu(
      Menu.buildFromTemplate([
        { label: 'Open To-Do', click: () => void ready.then(openMain) },
        { label: 'Show popup now', click: () => void ready.then(showPopup) },
        { type: 'separator' },
        { label: 'Quit', click: () => app.quit() },
      ]),
    );
    tray.on('click', () => void ready.then(openMain));
    await startApi();
  });

  ready
    .then(async () => {
      await applySettings();
      powerMonitor.on('resume', () => setTimeout(() => void trigger('sleep').catch(report), 3000));
      setInterval(() => void trigger('interval').catch(report), 60_000);
      if (process.argv.includes('--autostart')) await trigger('startup');
      else openMain();
    })
    .catch((error: Error) => {
      dialog.showErrorBox('To-Do could not start', `Check that PostgreSQL is running and .env is set up.\n\n${error.message}`);
      app.quit();
    });
}
