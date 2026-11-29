import * as fs from 'fs';
import * as path from 'path';
import { app } from 'electron';
import { Profile } from '../common/types';

const FAVORITES_FILE = 'favorites.json';

export class ProfileManager {
  private profilesPath: string;
  private favoritesPath: string;

  constructor() {
    const userDataPath = app.getPath('userData');
    if (!fs.existsSync(userDataPath)) {
      fs.mkdirSync(userDataPath, { recursive: true });
    }
    this.profilesPath = path.join(userDataPath, 'profiles.json');
    this.favoritesPath = path.join(userDataPath, FAVORITES_FILE);
  }

  getAll(): Profile[] {
    try {
      if (!fs.existsSync(this.profilesPath)) {
        const defaultProfile: Profile = {
          id: '1',
          name: 'Personal',
          partition: 'persist:profile-1'
        };
        this.saveProfiles([defaultProfile]);
        return [defaultProfile];
      }
      const data = fs.readFileSync(this.profilesPath, 'utf-8');
      return JSON.parse(data);
    } catch (e) {
      return [];
    }
  }

  private saveProfiles(profiles: Profile[]) {
    fs.writeFileSync(this.profilesPath, JSON.stringify(profiles, null, 2), 'utf-8');
  }

  getProfile(id: string): Profile | undefined {
    return this.getAll().find(p => p.id === id);
  }

  add(name: string): Profile {
    const profiles = this.getAll();
    const id = Date.now().toString();
    const newProfile: Profile = {
      id,
      name,
      partition: `persist:profile-${id}`
    };
    profiles.push(newProfile);
    this.saveProfiles(profiles);
    return newProfile;
  }

  remove(id: string): Profile[] {
    let profiles = this.getAll();
    profiles = profiles.filter(p => p.id !== id);
    this.saveProfiles(profiles);
    return profiles;
  }

  // Global favorites methods
  getFavorites(): string[] {
    try {
      if (!fs.existsSync(this.favoritesPath)) {
        return [];
      }
      const data = fs.readFileSync(this.favoritesPath, 'utf-8');
      return JSON.parse(data);
    } catch (e) {
      return [];
    }
  }

  saveFavorites(favorites: string[]) {
    fs.writeFileSync(this.favoritesPath, JSON.stringify(favorites, null, 2), 'utf-8');
  }
}
