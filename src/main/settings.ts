import * as fs from 'fs';
import * as path from 'path';
import { app } from 'electron';

const SETTINGS_FILE = 'settings.json';

export interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  sidebarWidth: number;
  showQuickAccess: boolean;
  showFavorites: boolean;
  compactMode: boolean;
  language: string;
}

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'system',
  sidebarWidth: 260,
  showQuickAccess: true,
  showFavorites: true,
  compactMode: false,
  language: 'pt-BR',
};

export class SettingsManager {
  private settingsPath: string;

  constructor() {
    const userDataPath = app.getPath('userData');
    if (!fs.existsSync(userDataPath)) {
      fs.mkdirSync(userDataPath, { recursive: true });
    }
    this.settingsPath = path.join(userDataPath, SETTINGS_FILE);
  }

  getSettings(): AppSettings {
    try {
      if (!fs.existsSync(this.settingsPath)) {
        return DEFAULT_SETTINGS;
      }
      const data = fs.readFileSync(this.settingsPath, 'utf-8');
      const parsed = JSON.parse(data);
      return { ...DEFAULT_SETTINGS, ...parsed };
    } catch (e) {
      return DEFAULT_SETTINGS;
    }
  }

  saveSettings(settings: Partial<AppSettings>): AppSettings {
    const current = this.getSettings();
    const updated = { ...current, ...settings };
    fs.writeFileSync(this.settingsPath, JSON.stringify(updated, null, 2), 'utf-8');
    return updated;
  }

  resetSettings(): AppSettings {
    fs.writeFileSync(this.settingsPath, JSON.stringify(DEFAULT_SETTINGS, null, 2), 'utf-8');
    return DEFAULT_SETTINGS;
  }
}