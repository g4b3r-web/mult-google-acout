import React, { useEffect, useState, useCallback } from 'react';
import { Profile } from '../common/types';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { theme } from './theme';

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
      onProfilesUpdated: (cb: (profiles: Profile[]) => void) => void;
      onProfileSwitched: (cb: (id: string) => void) => void;
      onUrlChanged: (cb: (url: string) => void) => void;
      onFavoritesUpdated: (cb: (favorites: string[]) => void) => void;
      onShortcutSwitch: (cb: (index: number) => void) => void;
    };
  }
}

export const App = () => {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [currentUrl, setCurrentUrl] = useState<string>('');
  const [addressInput, setAddressInput] = useState<string>('');
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState<string | null>(null);
  const [newProfileName, setNewProfileName] = useState('');
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    window.electron.getProfiles().then(list => {
      setProfiles(list);
      if (list.length > 0) {
        setActiveId(list[0].id);
      }
    });

    window.electron.getFavorites().then(favs => setFavorites(favs || []));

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
  }, []);

  const handleAddressBlur = useCallback((e: React.FocusEvent<HTMLInputElement>) => {
    if (e.target.value !== currentUrl) {
      window.electron.navigateUrl(e.target.value);
    }
    e.currentTarget.style.borderColor = theme.colors.borderMedium;
    e.currentTarget.style.boxShadow = 'none';
    e.currentTarget.style.backgroundColor = theme.colors.bgTertiary;
  }, [currentUrl]);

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
          showDeleteModal={showDeleteModal}
          onDeleteModalClose={handleDeleteClose}
          onAddConfirm={handleAddConfirm}
          onDeleteConfirm={handleDeleteConfirm}
          newProfileName={newProfileName}
          setNewProfileName={setNewProfileName}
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

      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};