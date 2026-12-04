import React from 'react';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { Settings } from './components/Settings';
import { useTheme, useProfiles, useFavorites, useUrlState, useSettings, useModals, useShortcuts, useInit } from './hooks';

export const AppShell: React.FC = () => {
  useInit();
  useShortcuts();

  const { profiles, activeId, switchProfile } = useProfiles();
  const { favorites, addCurrentPage, remove: removeFromFavorites, isFavorite } = useFavorites();
  const { settings, change: handleSettingsChange, reset: handleResetSettings } = useSettings();
  const { currentUrl, addressInput, canGoBack, canGoForward, navigate, addressSubmit, addressChange, addressFocus, addressBlur } = useUrlState();
  const { showAddModal, showDeleteModal, showSettings, newProfileName, setNewProfileName, handleAddOpen, handleAddConfirm, handleAddClose, handleDeleteOpen, handleDeleteConfirm, handleDeleteClose, handleSettingsOpen, handleSettingsClose } = useModals();

  const theme = useTheme(settings);
  const isFav = isFavorite(currentUrl);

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
        isFavorite={isFav}
        onNavigate={navigate}
        onAddressChange={addressChange}
        onAddressSubmit={addressSubmit}
        onAddressFocus={(e) => addressFocus(e, theme)}
        onAddressBlur={(e) => addressBlur(e, currentUrl, theme)}
        onGoBack={() => window.electron.goBack()}
        onGoForward={() => window.electron.goForward()}
        onToggleFavorite={() => addCurrentPage(currentUrl)}
        onQuickSiteClick={navigate}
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
          onSwitchProfile={switchProfile}
          onAddProfile={handleAddConfirm}
          onRemoveProfile={handleDeleteOpen}
          onNavigate={navigate}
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
        onClose={handleSettingsClose}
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