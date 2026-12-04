import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electron', {
  // Profile methods
  getProfiles: () => ipcRenderer.invoke('get-profiles'),
  switchProfile: (id: string) => ipcRenderer.send('switch-profile', id),
  addProfile: (name: string) => ipcRenderer.send('add-profile', name),
  removeProfile: (id: string) => ipcRenderer.send('remove-profile', id),

  // Navigation methods
  navigateUrl: (url: string) => ipcRenderer.send('navigate-url', url),
  goBack: () => ipcRenderer.send('go-back'),
  goForward: () => ipcRenderer.send('go-forward'),
  reloadPage: () => ipcRenderer.send('reload-page'),

  // Overlay method
  setOverlayOpen: (open: boolean) => ipcRenderer.send('set-overlay-open', open),

  // Favorites methods (global)
  getFavorites: () => ipcRenderer.invoke('get-favorites'),
  setFavorites: (favorites: string[]) => ipcRenderer.send('set-favorites', favorites),

  // Settings methods
  getSettings: () => ipcRenderer.invoke('get-settings'),
  setSettings: (settings: any) => ipcRenderer.send('set-settings', settings),
  resetSettings: () => ipcRenderer.send('reset-settings'),

  // Event listeners
  onProfilesUpdated: (callback: (profiles: any[]) => void) => {
    ipcRenderer.on('profiles-updated', (_, profiles) => callback(profiles));
  },
  onProfileSwitched: (callback: (id: string) => void) => {
    ipcRenderer.on('profile-switched', (_, id) => callback(id));
  },
  onUrlChanged: (callback: (url: string) => void) => {
    ipcRenderer.on('url-changed', (_, url) => callback(url));
  },
  onShortcutSwitch: (callback: (index: number) => void) => {
    ipcRenderer.on('shortcut-switch', (_, index) => callback(index));
  },
  onFavoritesUpdated: (callback: (favorites: string[]) => void) => {
    ipcRenderer.on('favorites-updated', (_, favorites) => callback(favorites));
  },
  onSettingsUpdated: (callback: (settings: any) => void) => {
    ipcRenderer.on('settings-updated', (_, settings) => callback(settings));
  }
});