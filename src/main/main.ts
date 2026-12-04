import { app, BrowserView, BrowserWindow, globalShortcut, session } from 'electron';
import * as path from 'path';
import { Profile } from '../common/types';
import { ProfileManager } from './profiles';
import { SettingsManager, AppSettings } from './settings';
import { setupIpcHandlers, MainProcessState } from './ipc-handlers';
import { setupOverlayHandler } from './overlay';

let mainWindow: BrowserWindow | null = null;
const views = new Map<string, BrowserView>();
const profileManager = new ProfileManager();
const settingsManager = new SettingsManager();
let currentActiveId: string | null = null;
let currentSettings: AppSettings = settingsManager.getSettings();

const TOP_BAR_HEIGHT = 50;

function getSidebarWidth(): number {
  return currentSettings.sidebarWidth;
}

function createMainWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    },
    titleBarStyle: 'hiddenInset'
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer/index.html'));

  mainWindow.on('resize', () => {
    if (currentActiveId) {
      updateViewBounds();
    }
  });

  // Global shortcuts: CmdOrCtrl+1..9
  for (let i = 1; i <= 9; i++) {
    globalShortcut.register(`CommandOrControl+${i}`, () => {
      mainWindow?.webContents.send('shortcut-switch', i - 1);
    });
  }

  const profiles = profileManager.getAll();
  if (profiles.length > 0) {
    switchProfile(profiles[0].id);
  }
}

function updateViewBounds(): void {
  if (!mainWindow || !currentActiveId) return;
  const view = views.get(currentActiveId);
  if (!view) return;

  const sidebarWidth = getSidebarWidth();
  const bounds = mainWindow.getContentBounds();
  view.setBounds({
    x: sidebarWidth,
    y: TOP_BAR_HEIGHT,
    width: bounds.width - sidebarWidth,
    height: bounds.height - TOP_BAR_HEIGHT
  });
}

function getOrCreateView(profile: Profile): BrowserView {
  if (views.has(profile.id)) return views.get(profile.id)!;

  const ses = session.fromPartition(profile.partition);
  const view = new BrowserView({
    webPreferences: {
      session: ses,
      sandbox: true,
      contextIsolation: true
    }
  });

  view.setAutoResize({
    width: true,
    height: true,
    horizontal: true,
    vertical: true
  });

  view.webContents.loadURL('https://accounts.google.com');

  view.webContents.on('did-navigate', (_, url) => {
    if (currentActiveId === profile.id) {
      mainWindow?.webContents.send('url-changed', url);
    }
  });

  view.webContents.on('did-navigate-in-page', (_, url) => {
    if (currentActiveId === profile.id) {
      mainWindow?.webContents.send('url-changed', url);
    }
  });

  views.set(profile.id, view);
  return view;
}

function switchProfile(profileId: string): void {
  if (!mainWindow) return;

  const profile = profileManager.getProfile(profileId);
  if (!profile) return;

  currentActiveId = profileId;
  const view = getOrCreateView(profile);

  mainWindow.setBrowserView(null);
  mainWindow.setBrowserView(view);
  updateViewBounds();

  mainWindow.webContents.send('profile-switched', profileId);
  mainWindow.webContents.send('url-changed', view.webContents.getURL());
}

// Build the state object for IPC handlers
const ipcState: MainProcessState = {
  get mainWindow() { return mainWindow; },
  views,
  profileManager,
  settingsManager,
  get currentActiveId() { return currentActiveId; },
  set currentActiveId(v) { currentActiveId = v; },
  get currentSettings() { return currentSettings; },
  set currentSettings(v) { currentSettings = v; },
  TOP_BAR_HEIGHT
};

// Setup IPC handlers
setupIpcHandlers(ipcState);

// Setup overlay handler
const overlayState = {
  get mainWindow() { return mainWindow; },
  views,
  get currentActiveId() { return currentActiveId; },
  set currentActiveId(v) { currentActiveId = v; },
  TOP_BAR_HEIGHT,
  getSidebarWidth
};
setupOverlayHandler(overlayState);

app.whenReady().then(createMainWindow);

app.on('window-all-closed', () => {
  globalShortcut.unregisterAll();
  if (process.platform !== 'darwin') {
    app.quit();
  }
});