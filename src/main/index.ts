import { app, BrowserWindow, BrowserView, ipcMain, session, globalShortcut } from 'electron';
import * as path from 'path';
import { ProfileManager } from './profiles';
import { SettingsManager, AppSettings } from './settings';
import { Profile } from '../common/types';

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

function createMainWindow() {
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
    updateViewBounds();
  });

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

function updateViewBounds() {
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

function switchProfile(profileId: string) {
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

ipcMain.handle('get-profiles', () => {
  return profileManager.getAll();
});

ipcMain.on('switch-profile', (_, id) => {
  switchProfile(id);
});

ipcMain.on('navigate-url', (_, urlString: string) => {
  if (!currentActiveId) return;
  const view = views.get(currentActiveId);
  if (!view) return;

  let targetUrl = urlString.trim();
  if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
    if (targetUrl.includes('.') && !targetUrl.includes(' ')) {
      targetUrl = 'https://' + targetUrl;
    } else {
      targetUrl = `https://www.google.com/search?q=${encodeURIComponent(targetUrl)}`;
    }
  }

  view.webContents.loadURL(targetUrl);
});

ipcMain.on('go-back', () => {
  if (!currentActiveId) return;
  const view = views.get(currentActiveId);
  if (view && view.webContents.canGoBack()) {
    view.webContents.goBack();
  }
});

ipcMain.on('go-forward', () => {
  if (!currentActiveId) return;
  const view = views.get(currentActiveId);
  if (view && view.webContents.canGoForward()) {
    view.webContents.goForward();
  }
});

ipcMain.on('reload-page', () => {
  if (!currentActiveId) return;
  const view = views.get(currentActiveId);
  if (view) {
    view.webContents.reload();
  }
});

ipcMain.on('set-overlay-open', (_, open: boolean) => {
  if (!mainWindow) return;
  if (open) {
    mainWindow.setBrowserView(null);
  } else if (currentActiveId) {
    const view = views.get(currentActiveId);
    if (view) {
      mainWindow.setBrowserView(view);
      updateViewBounds();
    }
  }
});

ipcMain.handle('get-favorites', () => {
  return profileManager.getFavorites();
});

ipcMain.on('set-favorites', (_, favorites: string[]) => {
  profileManager.saveFavorites(favorites);
  mainWindow?.webContents.send('favorites-updated', favorites);
});

ipcMain.on('add-profile', (_, name) => {
  const newProfile = profileManager.add(name || `Account ${profileManager.getAll().length + 1}`);
  mainWindow?.webContents.send('profiles-updated', profileManager.getAll());
  switchProfile(newProfile.id);
});

ipcMain.on('remove-profile', (_, id) => {
  const profiles = profileManager.remove(id);
  if (views.has(id)) {
    const view = views.get(id)!;
    (view.webContents as any).destroy?.();
    views.delete(id);
  }
  mainWindow?.webContents.send('profiles-updated', profiles);
  if (currentActiveId === id && profiles.length > 0) {
    switchProfile(profiles[0].id);
  }
});

// Settings IPC handlers
ipcMain.handle('get-settings', () => {
  return settingsManager.getSettings();
});

ipcMain.on('set-settings', (_, settings: Partial<AppSettings>) => {
  currentSettings = settingsManager.saveSettings(settings);
  mainWindow?.webContents.send('settings-updated', currentSettings);
});

ipcMain.on('reset-settings', () => {
  currentSettings = settingsManager.resetSettings();
  mainWindow?.webContents.send('settings-updated', currentSettings);
});

app.whenReady().then(createMainWindow);

app.on('window-all-closed', () => {
  globalShortcut.unregisterAll();
  if (process.platform !== 'darwin') {
    app.quit();
  }
});