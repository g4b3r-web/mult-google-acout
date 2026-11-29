export interface Profile {
  id: string;
  name: string;
  email?: string;
  avatarUrl?: string;
  partition: string; // e.g., 'persist:profile-1'
  favorites: string[]; // URLs of favorite pages
}

export interface AppState {
  profiles: Profile[];
  activeProfileId: string | null;
}
