import * as fs from 'fs';
import * as path from 'path';
import { app } from 'electron';
import { Profile } from '../common/types';

export class ProfileManager {
  private filePath: string;

  constructor() {
    const userDataPath = app.getPath('userData');
    if (!fs.existsSync(userDataPath)) {
      fs.mkdirSync(userDataPath, { recursive: true });
    }
    this.filePath = path.join(userDataPath, 'profiles.json');
  }

  getAll(): Profile[] {
    try {
      if (!fs.existsSync(this.filePath)) {
        const defaultProfile: Profile = {
          id: '1',
          name: 'Personal',
          partition: 'persist:profile-1'
        };
        this.save([defaultProfile]);
        return [defaultProfile];
      }
      const data = fs.readFileSync(this.filePath, 'utf-8');
      return JSON.parse(data);
    } catch (e) {
      return [];
    }
  }

  private save(profiles: Profile[]) {
    fs.writeFileSync(this.filePath, JSON.stringify(profiles, null, 2), 'utf-8');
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
    this.save(profiles);
    return newProfile;
  }

  remove(id: string): Profile[] {
    let profiles = this.getAll();
    profiles = profiles.filter(p => p.id !== id);
    this.save(profiles);
    return profiles;
  }
}
