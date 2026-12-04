import { useEffect, useState, useCallback, useMemo } from 'react';
import { Profile } from '../common/types';
import { createTheme, Theme, ThemeMode } from './theme';

export interface AppSettings {
  theme: ThemeMode;
  sidebarWidth: number;
  showQuickAccess: boolean;
  showFavorites: boolean;
  compactMode: boolean;
  language: string;
}

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  sidebarWidth: 260,
  showQuickAccess: true,
  showFavorites: true,
  compactMode: false,
  language: 'pt-BR',
};

export function useTheme(settings: AppSettings): Theme {
  return useMemo(() => createTheme(settings.theme), [settings.theme]);
}

export function useOverlay() {
  const setOverlayOpen = useCallback((open: boolean) => {
    window.electron.setOverlayOpen(open);
  }, []);

  return { setOverlayOpen };
}

export function useProfiles() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    window.electron.getProfiles().then(list => {
      setProfiles(list);
      if (list.length > 0) {
        setActiveId(list[0].id);
      }
    });

    window.electron.onProfilesUpdated(list => {
      setProfiles(list);
    });

    window.electron.onProfileSwitched(id => {
      setActiveId(id);
    });
  }, []);

  const switchProfile = useCallback((id: string) => {
    setActiveId(id);
    window.electron.switchProfile(id);
  }, []);

  return { profiles, activeId, switchProfile };
}

export function useFavorites() {
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    window.electron.getFavorites().then(favs => setFavorites(favs || []));
    window.electron.onFavoritesUpdated(favs => setFavorites(favs));
  }, []);

  const addCurrentPage = useCallback((currentUrl: string) => {
    if (!currentUrl) return;
    if (favorites.includes(currentUrl)) {
      const updated = favorites.filter(f => f !== currentUrl);
      setFavorites(updated);
      window.electron.setFavorites(updated);
    } else {
      const updated = [...favorites, currentUrl];
      setFavorites(updated);
      window.electron.setFavorites(updated);
    }
  }, [favorites]);

  const remove = useCallback((url: string) => {
    const updated = favorites.filter(f => f !== url);
    setFavorites(updated);
    window.electron.setFavorites(updated);
  }, [favorites]);

  return { favorites, addCurrentPage, remove, isFavorite: (url: string) => favorites.includes(url) };
}

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    window.electron.getSettings().then(s => setSettings({ ...DEFAULT_SETTINGS, ...s }));
    window.electron.onSettingsUpdated(s => setSettings(prev => ({ ...prev, ...s })));
  }, []);

  const change = useCallback((newSettings: Partial<AppSettings>) => {
    window.electron.setSettings(newSettings);
  }, []);

  const reset = useCallback(() => {
    window.electron.resetSettings();
  }, []);

  return { settings, change, reset };
}

export function useUrlState() {
  const [currentUrl, setCurrentUrl] = useState<string>('');
  const [addressInput, setAddressInput] = useState<string>('');
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);

  useEffect(() => {
    window.electron.onUrlChanged(url => {
      setCurrentUrl(url);
      setAddressInput(url);
    });
  }, []);

  const navigate = useCallback((url: string) => {
    window.electron.navigateUrl(url);
  }, []);

  const addressSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (addressInput.trim()) {
      window.electron.navigateUrl(addressInput.trim());
    }
  }, [addressInput]);

  const addressChange = useCallback((value: string) => {
    setAddressInput(value);
  }, []);

  const addressFocus = useCallback((e: React.FocusEvent<HTMLInputElement>, theme: Theme) => {
    e.currentTarget.style.borderColor = theme.colors.borderFocus;
    e.currentTarget.style.boxShadow = theme.colors.shadowFocus;
    e.currentTarget.style.backgroundColor = theme.colors.bgSecondary;
    e.currentTarget.select();
  }, []);

  const addressBlur = useCallback((e: React.FocusEvent<HTMLInputElement>, currentUrl: string, theme: Theme) => {
    if (e.target.value !== currentUrl) {
      window.electron.navigateUrl(e.target.value);
    }
    e.currentTarget.style.borderColor = theme.colors.borderMedium;
    e.currentTarget.style.boxShadow = 'none';
    e.currentTarget.style.backgroundColor = theme.colors.bgTertiary;
  }, []);

  return {
    currentUrl,
    setCurrentUrl,
    addressInput,
    canGoBack,
    setCanGoBack,
    canGoForward,
    setCanGoForward,
    navigate,
    addressSubmit,
    addressChange,
    addressFocus,
    addressBlur
  };
}

export function useShortcuts() {
  useEffect(() => {
    window.electron.onShortcutSwitch(index => {
      window.electron.getProfiles().then(currentProfiles => {
        if (currentProfiles[index]) {
          window.electron.switchProfile(currentProfiles[index].id);
        }
      });
    });
  }, []);
}

export function useModals() {
  const { setOverlayOpen } = useOverlay();

  const [showAddModal, setShowAddModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [newProfileName, setNewProfileName] = useState('');

  const handleAddOpen = useCallback(() => {
    setNewProfileName('');
    setShowAddModal(true);
    setOverlayOpen(true);
  }, [setOverlayOpen]);

  const handleAddConfirm = useCallback(() => {
    if (newProfileName.trim()) {
      window.electron.addProfile(newProfileName.trim());
    }
  }, [newProfileName]);

  const handleAddClose = useCallback(() => {
    setShowAddModal(false);
    setOverlayOpen(false);
  }, [setOverlayOpen]);

  const handleDeleteOpen = useCallback((id: string) => {
    setShowDeleteModal(id);
    setOverlayOpen(true);
  }, [setOverlayOpen]);

  const handleDeleteConfirm = useCallback(() => {
    if (showDeleteModal) {
      window.electron.removeProfile(showDeleteModal);
    }
  }, [showDeleteModal]);

  const handleDeleteClose = useCallback(() => {
    setShowDeleteModal(null);
    setOverlayOpen(false);
  }, [setOverlayOpen]);

  const handleSettingsOpen = useCallback(() => {
    setShowSettings(true);
    setOverlayOpen(true);
  }, [setOverlayOpen]);

  const handleSettingsClose = useCallback(() => {
    setShowSettings(false);
    setOverlayOpen(false);
  }, [setOverlayOpen]);

  return {
    showAddModal,
    showDeleteModal,
    showSettings,
    newProfileName,
    setNewProfileName,
    handleAddOpen,
    handleAddConfirm,
    handleAddClose,
    handleDeleteOpen,
    handleDeleteConfirm,
    handleDeleteClose,
    handleSettingsOpen,
    handleSettingsClose
  };
}

export function useInit() {
  const { setOverlayOpen } = useOverlay();

  useEffect(() => {
    setOverlayOpen(false);
  }, [setOverlayOpen]);
}