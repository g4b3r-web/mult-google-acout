import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Profile } from '../common/types';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { Settings } from './components/Settings';
import { createTheme, Theme, ThemeMode } from './theme';

declare global {
  interface Window {
    electron: {
      getProfiles: () => Promise<Profile[]>;
      switchProfile: (id: string) => void;
      addProfile: (name: string) => void;
      removeProfile: (id: string) => void;
      navigateUrl: (url: string) => void;
      goBack: () => void;
      goForward: () => void;
      reloadPage: () => void;
      setOverlayOpen: (open: boolean) => void;
      getFavorites: () => Promise<string[]>;
      setFavorites: (favorites: string[]) => void;
      getSettings: () => Promise<any>;
      setSettings: (settings: any) => void;
      resetSettings: () => void;
      onProfilesUpdated: (cb: (profiles: Profile[]) => void) => void;
      onProfileSwitched: (cb: (id: string) => void) => void;
      onUrlChanged: (cb: (url: string) => void) => void;
      onFavoritesUpdated: (cb: (favorites: string[]) => void) => void;
      onShortcutSwitch: (cb: (index: number) => void) => void;
      onSettingsUpdated: (cb: (settings: any) => void) => void;
    };
  }
}

interface AppSettings {
  theme: ThemeMode;
  sidebarWidth: number;
  showQuickAccess: boolean;
  showFavorites: boolean;
  compactMode: boolean;
  language: string;
}

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  sidebarWidth: 260,
  showQuickAccess: true,
  showFavorites: true,
  compactMode: false,
  language: 'pt-BR',
};

export const App = () => {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [currentUrl, setCurrentUrl] = useState<string>('');
  const [addressInput, setAddressInput] = useState<string>('');
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [newProfileName, setNewProfileName] = useState('');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);

  const theme = useMemo(() => createTheme(settings.theme), [settings.theme]);

  useEffect(() => {
    window.electron.getProfiles().then(list => {
      setProfiles(list);
      if (list.length > 0) {
        setActiveId(list[0].id);
      }
    });

    window.electron.getFavorites().then(favs => setFavorites(favs || []));

    window.electron.getSettings().then(s => setSettings({ ...DEFAULT_SETTINGS, ...s }));

    window.electron.onProfilesUpdated(list => {
      setProfiles(list);
    });

    window.electron.onProfileSwitched(id => {
      setActiveId(id);
    });

    window.electron.onUrlChanged(url => {
      setCurrentUrl(url);
      setAddressInput(url);
    });

    window.electron.onFavoritesUpdated(favs => {
      setFavorites(favs);
    });

    window.electron.onSettingsUpdated(s => {
      setSettings(prev => ({ ...prev, ...s }));
    });

    window.electron.onShortcutSwitch(index => {
      setProfiles(currentProfiles => {
        if (currentProfiles[index]) {
          setActiveId(currentProfiles[index].id);
          window.electron.switchProfile(currentProfiles[index].id);
        }
        return currentProfiles;
      });
    });

    // Initialize overlay state from main process
    window.electron.setOverlayOpen(false);
  }, []);

  const handleSwitch = useCallback((id: string) => {
    setActiveId(id);
    window.electron.switchProfile(id);
  }, []);

  const handleAddOpen = useCallback(() => {
    setNewProfileName('');
    setShowAddModal(true);
    window.electron.setOverlayOpen(true);
  }, []);

  const handleAddConfirm = useCallback(() => {
    if (newProfileName.trim()) {
      window.electron.addProfile(newProfileName.trim());
    }
  }, [newProfileName]);

  const handleAddClose = useCallback(() => {
    setShowAddModal(false);
    window.electron.setOverlayOpen(false);
  }, []);

  const handleDeleteOpen = useCallback((id: string) => {
    setShowDeleteModal(id);
    window.electron.setOverlayOpen(true);
  }, []);

  const handleSettingsOpen = useCallback(() => {
    setShowSettings(true);
    window.electron.setOverlayOpen(true);
  }, []);

  const handleSettingsClose = useCallback(() => {
    setShowSettings(false);
    window.electron.setOverlayOpen(false);
  }, []);

  const handleDeleteConfirm = useCallback(() => {
    if (showDeleteModal) {
      window.electron.removeProfile(showDeleteModal);
    }
  }, [showDeleteModal]);

  const handleDeleteClose = useCallback(() => {
    setShowDeleteModal(null);
    window.electron.setOverlayOpen(false);
  }, []);

  const handleNavigate = useCallback((url: string) => {
    window.electron.navigateUrl(url);
  }, []);

  const handleAddressSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (addressInput.trim()) {
      window.electron.navigateUrl(addressInput.trim());
    }
  }, [addressInput]);

  const handleAddressChange = useCallback((value: string) => {
    setAddressInput(value);
  }, []);

  const handleAddressFocus = useCallback((e: React.FocusEvent<HTMLInputElement>) => {
    e.currentTarget.style.borderColor = theme.colors.borderFocus;
    e.currentTarget.style.boxShadow = theme.colors.shadowFocus;
    e.currentTarget.style.backgroundColor = theme.colors.bgSecondary;
    e.currentTarget.select();
  }, [theme]);

  const handleAddressBlur = useCallback((e: React.FocusEvent<HTMLInputElement>) => {
    if (e.target.value !== currentUrl) {
      window.electron.navigateUrl(e.target.value);
    }
    e.currentTarget.style.borderColor = theme.colors.borderMedium;
    e.currentTarget.style.boxShadow = 'none';
    e.currentTarget.style.backgroundColor = theme.colors.bgTertiary;
  }, [currentUrl, theme]);

  const addCurrentPageToFavorites = useCallback(() => {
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
  }, [currentUrl, favorites]);

  const removeFromFavorites = useCallback((url: string) => {
    const updated = favorites.filter(f => f !== url);
    setFavorites(updated);
    window.electron.setFavorites(updated);
  }, [favorites]);

  const handleQuickSite = useCallback((url: string) => {
    window.electron.navigateUrl(url);
  }, []);

  const handleSettingsChange = useCallback((newSettings: Partial<AppSettings>) => {
    window.electron.setSettings(newSettings);
  }, []);

  const handleResetSettings = useCallback(() => {
    window.electron.resetSettings();
  }, []);

  const isFavorite = favorites.includes(currentUrl);

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: theme.colors.bgPrimary,
      overflow: 'hidden',
      fontFamily: theme.typography.fontFamily,
      color: theme.colors.textPrimary,
    }}>
      {/* Top Navigation Bar */}
      <TopBar
        currentUrl={currentUrl}
        addressInput={addressInput}
        isFavorite={isFavorite}
        onNavigate={handleNavigate}
        onAddressChange={handleAddressChange}
        onAddressSubmit={handleAddressSubmit}
        onAddressFocus={handleAddressFocus}
        onAddressBlur={handleAddressBlur}
        onGoBack={() => window.electron.goBack()}
        onGoForward={() => window.electron.goForward()}
        onToggleFavorite={addCurrentPageToFavorites}
        onQuickSiteClick={handleQuickSite}
        canGoBack={canGoBack}
        canGoForward={canGoForward}
        showQuickAccess={settings.showQuickAccess}
        theme={theme}
      />

      {/* Main Content Area */}
      <div style={{
        flex: 1,
        display: 'flex',
        overflow: 'hidden',
      }}>
        {/* Sidebar */}
        <Sidebar
          profiles={profiles}
          activeId={activeId}
          favorites={favorites}
          onSwitchProfile={handleSwitch}
          onAddProfile={handleAddConfirm}
          onRemoveProfile={handleDeleteOpen}
          onNavigate={handleNavigate}
          onRemoveFavorite={removeFromFavorites}
          showAddModal={showAddModal}
          onAddModalClose={handleAddClose}
          onAddModalOpen={handleAddOpen}
          showDeleteModal={showDeleteModal}
          onDeleteModalClose={handleDeleteClose}
          onAddConfirm={handleAddConfirm}
          onDeleteConfirm={handleDeleteConfirm}
          newProfileName={newProfileName}
          setNewProfileName={setNewProfileName}
          onOpenSettings={handleSettingsOpen}
          onCloseSettings={handleSettingsClose}
          showFavorites={settings.showFavorites}
          compactMode={settings.compactMode}
          sidebarWidth={settings.sidebarWidth}
          theme={theme}
        />

        {/* Web Content Area */}
        <div
          id="webview-container"
          style={{
            flex: 1,
            backgroundColor: theme.colors.bgSecondary,
            position: 'relative',
          }}
        />
      </div>

      {/* Settings Modal */}
      <Settings
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        settings={settings}
        onChange={handleSettingsChange}
        onReset={handleResetSettings}
        theme={theme}
      />

      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};