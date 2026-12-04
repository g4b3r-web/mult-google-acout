import { ipcMain, BrowserWindow, BrowserView, session } from 'electron';
import { ProfileManager } from './profiles';
import { SettingsManager, AppSettings } from './settings';
import { Profile } from '../common/types';

export interface MainProcessState {
  mainWindow: BrowserWindow | null;
  views: Map<string, BrowserView>;
  profileManager: ProfileManager;
  settingsManager: SettingsManager;
  currentActiveId: string | null;
  currentSettings: AppSettings;
  TOP_BAR_HEIGHT: number;
}

export function setupIpcHandlers(state: MainProcessState): void {
  const { mainWindow, views, profileManager, settingsManager, currentActiveId, currentSettings, TOP_BAR_HEIGHT } = state;

  function getSidebarWidth(): number {
    return state.currentSettings.sidebarWidth;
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
      if (state.currentActiveId === profile.id) {
        state.mainWindow?.webContents.send('url-changed', url);
      }
    });

    view.webContents.on('did-navigate-in-page', (_, url) => {
      if (state.currentActiveId === profile.id) {
        state.mainWindow?.webContents.send('url-changed', url);
      }
    });

    views.set(profile.id, view);
    return view;
  }

  function updateViewBounds(): void {
    if (!state.mainWindow || !state.currentActiveId) return;
    const view = views.get(state.currentActiveId);
    if (!view) return;

    const sidebarWidth = getSidebarWidth();
    const bounds = state.mainWindow.getContentBounds();
    view.setBounds({
      x: sidebarWidth,
      y: state.TOP_BAR_HEIGHT,
      width: bounds.width - sidebarWidth,
      height: bounds.height - state.TOP_BAR_HEIGHT
    });
  }

  function switchProfile(profileId: string): void {
    if (!state.mainWindow) return;

    const profile = profileManager.getProfile(profileId);
    if (!profile) return;

    state.currentActiveId = profileId;
    const view = getOrCreateView(profile);

    state.mainWindow.setBrowserView(null);
    state.mainWindow.setBrowserView(view);
    updateViewBounds();

    state.mainWindow.webContents.send('profile-switched', profileId);
    state.mainWindow.webContents.send('url-changed', view.webContents.getURL());
  }

  // Profile handlers
  ipcMain.handle('get-profiles', () => {
    return profileManager.getAll();
  });

  ipcMain.on('switch-profile', (_, id) => {
    switchProfile(id);
  });

  ipcMain.on('add-profile', (_, name) => {
    const newProfile = profileManager.add(name || `Account ${profileManager.getAll().length + 1}`);
    state.mainWindow?.webContents.send('profiles-updated', profileManager.getAll());
    switchProfile(newProfile.id);
  });

  ipcMain.on('remove-profile', (_, id) => {
    const profiles = profileManager.remove(id);
    if (views.has(id)) {
      const view = views.get(id)!;
      (view.webContents as any).destroy?.();
      views.delete(id);
    }
    state.mainWindow?.webContents.send('profiles-updated', profiles);
    if (state.currentActiveId === id && profiles.length > 0) {
      switchProfile(profiles[0].id);
    }
  });

  // Navigation handlers
  ipcMain.on('navigate-url', (_, urlString: string) => {
    if (!state.currentActiveId) return;
    const view = views.get(state.currentActiveId);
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
    if (!state.currentActiveId) return;
    const view = views.get(state.currentActiveId);
    if (view && view.webContents.canGoBack()) {
      view.webContents.goBack();
    }
  });

  ipcMain.on('go-forward', () => {
    if (!state.currentActiveId) return;
    const view = views.get(state.currentActiveId);
    if (view && view.webContents.canGoForward()) {
      view.webContents.goForward();
    }
  });

  ipcMain.on('reload-page', () => {
    if (!state.currentActiveId) return;
    const view = views.get(state.currentActiveId);
    if (view) {
      view.webContents.reload();
    }
  });

  // Favorites handlers (global)
  ipcMain.handle('get-favorites', () => {
    return profileManager.getFavorites();
  });

  ipcMain.on('set-favorites', (_, favorites: string[]) => {
    profileManager.saveFavorites(favorites);
    state.mainWindow?.webContents.send('favorites-updated', favorites);
  });

  // Settings handlers
  ipcMain.handle('get-settings', () => {
    return settingsManager.getSettings();
  });

  ipcMain.on('set-settings', (_, settings: Partial<AppSettings>) => {
    state.currentSettings = settingsManager.saveSettings(settings);
    state.mainWindow?.webContents.send('settings-updated', state.currentSettings);
  });

  ipcMain.on('reset-settings', () => {
    state.currentSettings = settingsManager.resetSettings();
    state.mainWindow?.webContents.send('settings-updated', state.currentSettings);
  });
}