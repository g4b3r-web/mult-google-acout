import React, { useEffect, useState } from 'react';
import { Profile } from '../common/types';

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
      getFavorites: (profileId: string) => Promise<string[]>;
      setFavorites: ({ profileId, favorites }: { profileId: string; favorites: string[] }) => void;
      onProfilesUpdated: (cb: (profiles: Profile[]) => void) => void;
      onProfileSwitched: (cb: (id: string) => void) => void;
      onUrlChanged: (cb: (url: string) => void) => void;
      onFavoritesUpdated: (cb: (profileId: string, favorites: string[]) => void) => void;
      onShortcutSwitch: (cb: (index: number) => void) => void;
    };
  }
}

const QUICK_SITES = [
  { name: 'Gmail', url: 'https://mail.google.com', icon: '📧' },
  { name: 'Drive', url: 'https://drive.google.com', icon: '📁' },
  { name: 'Calendar', url: 'https://calendar.google.com', icon: '📅' },
  { name: 'YouTube', url: 'https://youtube.com', icon: '🎬' },
  { name: 'Maps', url: 'https://maps.google.com', icon: '🗺️' },
  { name: 'Photos', url: 'https://photos.google.com', icon: '🖼️' },
];

const Modal = ({ isOpen, onClose, title, children, actionLabel, onAction, actionVariant = 'primary' }: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  actionVariant?: 'primary' | 'danger';
}) => {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.4)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        animation: 'fadeIn 0.15s ease'
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: '#fff',
          borderRadius: '12px',
          padding: '24px',
          minWidth: '340px',
          maxWidth: '420px',
          boxShadow: '0 12px 40px rgba(0,0,0,0.15)',
          animation: 'slideUp 0.2s ease'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 style={{ margin: '0 0 16px 0', fontSize: '1.1rem', color: '#202124' }}>{title}</h3>
        {children}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '24px' }}>
          <button
            onClick={onClose}
            style={{
              padding: '10px 20px',
              border: '1px solid #dadce0',
              borderRadius: '6px',
              backgroundColor: '#fff',
              color: '#3c4043',
              fontSize: '0.9rem',
              fontWeight: 500,
              cursor: 'pointer'
            }}
          >
            Cancel
          </button>
          {actionLabel && onAction && (
            <button
              onClick={() => { onAction(); onClose(); }}
              style={{
                padding: '10px 20px',
                border: 'none',
                borderRadius: '6px',
                backgroundColor: actionVariant === 'danger' ? '#d93025' : '#1a73e8',
                color: '#fff',
                fontSize: '0.9rem',
                fontWeight: 500,
                cursor: 'pointer'
              }}
            >
              {actionLabel}
            </button>
          )}
        </div>
      </div>
      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
};

export const App = () => {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [currentUrl, setCurrentUrl] = useState<string>('');
  const [addressInput, setAddressInput] = useState<string>('');
  const [showQuickSites, setShowQuickSites] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState<string | null>(null);
  const [newProfileName, setNewProfileName] = useState('');
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    window.electron.getProfiles().then(list => {
      setProfiles(list);
      if (list.length > 0) {
        setActiveId(list[0].id);
        window.electron.getFavorites(list[0].id).then(favs => setFavorites(favs || []));
      }
    });

    window.electron.onProfilesUpdated(list => {
      setProfiles(list);
    });

    window.electron.onProfileSwitched(id => {
      setActiveId(id);
      window.electron.getFavorites(id).then(favs => setFavorites(favs || []));
    });

    window.electron.onUrlChanged(url => {
      setCurrentUrl(url);
      setAddressInput(url);
    });

    window.electron.onFavoritesUpdated((profileId, favs) => {
      if (profileId === activeId) {
        setFavorites(favs);
      }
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

  const handleSwitch = (id: string) => {
    setActiveId(id);
    window.electron.switchProfile(id);
  };

  const handleAddOpen = () => {
    setNewProfileName('');
    setShowAddModal(true);
    window.electron.setOverlayOpen(true);
  };

  const handleAddConfirm = () => {
    if (newProfileName.trim()) {
      window.electron.addProfile(newProfileName.trim());
    }
  };

  const addCurrentPageToFavorites = () => {
    if (!currentUrl) return;
    if (isFavoriteUrl(currentUrl)) {
      removeFromFavorites(currentUrl);
    } else {
      const updated = [...favorites, currentUrl];
      setFavorites(updated);
      if (activeId) {
        window.electron.setFavorites({ profileId: activeId, favorites: updated });
      }
    }
  };

  const removeFromFavorites = (url: string) => {
    const updated = favorites.filter(f => f !== url);
    setFavorites(updated);
    if (activeId) {
      window.electron.setFavorites({ profileId: activeId, favorites: updated });
    }
  };

  const isFavoriteUrl = (url: string) => favorites.includes(url);

  const handleDeleteOpen = (id: string) => {
    setShowDeleteModal(id);
  };

  const handleDeleteConfirm = () => {
    if (showDeleteModal) {
      window.electron.removeProfile(showDeleteModal);
    }
  };

  const handleAddClose = () => {
    setShowAddModal(false);
    window.electron.setOverlayOpen(false);
  };

  const handleDeleteClose = () => {
    setShowDeleteModal(null);
    window.electron.setOverlayOpen(false);
  };

  const handleNavigate = (e: React.FormEvent) => {
    e.preventDefault();
    if (addressInput.trim()) {
      window.electron.navigateUrl(addressInput.trim());
    }
  };

  const handleQuickSite = (url: string) => {
    window.electron.navigateUrl(url);
  };

  const activeProfile = profiles.find(p => p.id === activeId);

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: '#f0f2f5',
      overflow: 'hidden'
    }}>
      {/* Top Navigation Bar */}
      <div style={{
        height: '50px',
        backgroundColor: '#ffffff',
        borderBottom: '1px solid #e1e4e8',
        display: 'flex',
        alignItems: 'center',
        padding: '0 16px',
        gap: '12px',
        position: 'relative',
        zIndex: 10,
        flexShrink: 0
      }}>
        {/* Nav Buttons */}
        <button
          onClick={() => window.electron.goBack()}
          disabled={!currentUrl}
          title="Back (Alt+Left)"
          style={{
            padding: '6px 10px',
            border: 'none',
            background: 'none',
            cursor: 'pointer',
            borderRadius: '6px',
            color: '#3c4043',
            fontSize: '1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          ←
        </button>
        <button
          onClick={() => window.electron.goForward()}
          disabled={!currentUrl}
          title="Forward (Alt+Right)"
          style={{
            padding: '6px 10px',
            border: 'none',
            background: 'none',
            cursor: 'pointer',
            borderRadius: '6px',
            color: '#3c4043',
            fontSize: '1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          →
        </button>
        <button
          onClick={() => addCurrentPageToFavorites()}
          title={isFavoriteUrl(currentUrl) ? 'Remove from favorites' : 'Add to favorites'}
          style={{
            padding: '6px 10px',
            border: 'none',
            background: 'none',
            cursor: 'pointer',
            borderRadius: '6px',
            color: isFavoriteUrl(currentUrl) ? '#ff9800' : '#3c4043',
            fontSize: '1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          {isFavoriteUrl(currentUrl) ? '★' : '☆'}
        </button>

        {/* Address Bar */}
        <form onSubmit={handleNavigate} style={{ flex: 1, maxWidth: '700px' }}>
          <input
            type="text"
            value={addressInput}
            onChange={(e) => setAddressInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                window.electron.navigateUrl(e.currentTarget.value);
              }
            }}
            onBlur={(e) => {
              if (e.target.value !== currentUrl) {
                window.electron.navigateUrl(e.target.value);
              }
              e.currentTarget.style.borderColor = '#dadce0';
              e.currentTarget.style.boxShadow = 'none';
              e.currentTarget.style.backgroundColor = '#f8f9fa';
            }}
            placeholder="Enter URL or search..."
            style={{
              width: '100%',
              padding: '8px 14px',
              border: '1px solid #dadce0',
              borderRadius: '24px',
              fontSize: '0.9rem',
              outline: 'none',
              backgroundColor: '#f8f9fa',
              color: '#202124',
              transition: 'border 0.2s, box-shadow 0.2s, background 0.2s'
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = '#1a73e8';
              e.currentTarget.style.boxShadow = '0 0 0 3px rgba(26,115,232,0.15)';
              e.currentTarget.style.backgroundColor = '#fff';
              e.currentTarget.select();
            }}
          />
        </form>

        {/* Quick Sites Dropdown */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setShowQuickSites(!showQuickSites)}
            style={{
              padding: '8px 14px',
              border: '1px solid #dadce0',
              borderRadius: '24px',
              backgroundColor: '#f8f9fa',
              color: '#3c4043',
              fontSize: '0.85rem',
              fontWeight: 500,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            🔗 Quick Access
          </button>
          {showQuickSites && (
            <div
              style={{
                position: 'absolute',
                bottom: 'calc(100% + 8px)',
                right: 0,
                background: '#fff',
                border: '1px solid #e1e4e8',
                borderRadius: '12px',
                boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                padding: '8px',
                minWidth: '200px',
                zIndex: 20,
                animation: 'slideUp 0.15s ease'
              }}
            >
              {QUICK_SITES.map(site => (
                <button
                  key={site.url}
                  onClick={() => {
                    handleQuickSite(site.url);
                    setShowQuickSites(false);
                  }}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '10px 12px',
                    border: 'none',
                    background: 'none',
                    cursor: 'pointer',
                    borderRadius: '8px',
                    fontSize: '0.9rem',
                    color: '#3c4043',
                    textAlign: 'left',
                    transition: 'background 0.15s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f1f3f4'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <span style={{ fontSize: '1.1rem' }}>{site.icon}</span>
                  {site.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div style={{
        flex: 1,
        display: 'flex',
        overflow: 'hidden'
      }}>
        {/* Sidebar */}
        <div style={{
          width: '260px',
          height: 'calc(100vh - 50px)',
          backgroundColor: '#ffffff',
          borderRight: '1px solid #e1e4e8',
          display: 'flex',
          flexDirection: 'column',
          userSelect: 'none',
          flexShrink: 0
        }}>
          {/* Header */}
          <div style={{
            padding: '20px 16px 12px 16px',
            borderBottom: '1px solid #f0f2f5'
          }}>
            <h2 style={{ margin: 0, fontSize: '1.1rem', color: '#1a73e8', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>🌐</span> Google Profiles
            </h2>
            <div style={{ fontSize: '0.75rem', color: '#5f6368', marginTop: '4px' }}>
              Isolated sessions, zero data leak
            </div>
          </div>

          {/* Profiles List */}
          <div style={{
            flex: 1,
            overflowY: 'auto',
            padding: '12px'
          }}>
            {profiles.map((p, index) => {
              const isActive = activeId === p.id;
              return (
                <div
                  key={p.id}
                  onClick={() => handleSwitch(p.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    marginBottom: '6px',
                    backgroundColor: isActive ? '#e8f0fe' : 'transparent',
                    color: isActive ? '#1a73e8' : '#3c4043',
                    fontWeight: isActive ? 600 : 400,
                    transition: 'background 0.2s',
                    position: 'relative'
                  }}
                >
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    backgroundColor: isActive ? '#1a73e8' : '#dadce0',
                    color: isActive ? '#ffffff' : '#3c4043',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.9rem',
                    fontWeight: 600,
                    marginRight: '12px',
                    flexShrink: 0
                  }}>
                    {p.name.charAt(0).toUpperCase()}
                  </div>

                  <div style={{ flex: 1, overflow: 'hidden' }}>
                    <div style={{
                      fontSize: '0.9rem',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}>
                      {p.name}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: '#5f6368', opacity: 0.8 }}>
                      Ctrl+{index + 1}
                    </div>
                  </div>

                  {profiles.length > 1 && (
                    <button
                      onClick={(e) => handleDeleteOpen(p.id)}
                      title="Remove profile"
                      style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        color: '#5f6368',
                        fontSize: '0.9rem',
                        padding: '4px 6px',
                        borderRadius: '4px',
                        opacity: 0.6
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')}
                      onMouseLeave={(e) => (e.currentTarget.style.opacity = '0.6')}
                    >
                      ✕
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Favorites Section */}
          <div style={{
            flex: 1,
            marginTop: '16px',
            padding: '12px',
            borderTop: '1px solid #f0f2f5'
          }}>
            {favorites.length > 0 ? (
              <>
                <div style={{ fontSize: '0.9rem', color: '#3c4043', fontWeight: 500, marginBottom: '8px' }}>
                  Favoritos
                </div>
                {favorites.map((url, index) => (
                  <div
                    key={url}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      padding: '4px 0',
                      position: 'relative'
                    }}
                  >
                    <button
                      onClick={() => window.electron.navigateUrl(url)}
                      title={url}
                      style={{
                        flex: 1,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '8px 12px',
                        border: 'none',
                        background: 'none',
                        cursor: 'pointer',
                        borderRadius: '6px',
                        fontSize: '0.85rem',
                        color: '#3c4043',
                        textAlign: 'left',
                        transition: 'background 0.15s',
                        overflow: 'hidden',
                        whiteSpace: 'nowrap',
                        textOverflow: 'ellipsis'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f1f3f4'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      <span style={{ fontSize: '1rem', width: '20px', textAlign: 'center' }}>🔖</span>
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {url.replace(/^https?:\/\/(www\.)?/, '').substring(0, 30)}
                      </span>
                    </button>
                    <button
                      onClick={() => removeFromFavorites(url)}
                      style={{
                        padding: '4px 8px',
                        border: 'none',
                        background: 'none',
                        cursor: 'pointer',
                        color: '#5f6368',
                        opacity: 0.5
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.opacity = 1}
                      onMouseLeave={(e) => e.currentTarget.style.opacity = 0.5}
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </>
            ) : (
              <div style={{ fontSize: '0.85rem', color: '#5f6368', textAlign: 'center', padding: '12px', opacity: 0.7 }}>
                Nenhum favorito salvo
              </div>
            )}
          </div>

          {/* Footer / Add Button */}
          <div style={{
            padding: '16px',
            borderTop: '1px solid #f0f2f5',
            backgroundColor: '#fafbfc'
          }}>
            <button
              onClick={handleAddOpen}
              style={{
                width: '100%',
                padding: '10px',
                backgroundColor: '#1a73e8',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                fontSize: '0.9rem',
                fontWeight: 500,
                cursor: 'pointer',
                boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                transition: 'background 0.2s'
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#1557b0')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#1a73e8')}
            >
              + Add Account
            </button>
          </div>

          {/* Footer / Add Button */}
          <div style={{
            padding: '16px',
            borderTop: '1px solid #f0f2f5',
            backgroundColor: '#fafbfc'
          }}>
            <button
              onClick={handleAddOpen}
              style={{
                width: '100%',
                padding: '10px',
                backgroundColor: '#1a73e8',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                fontSize: '0.9rem',
                fontWeight: 500,
                cursor: 'pointer',
                boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                transition: 'background 0.2s'
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#1557b0')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#1a73e8')}
            >
              + Add Account
            </button>
          </div>
        </div>

        {/* Web Content Area */}
        <div
          id="webview-container"
          style={{
            flex: 1,
            backgroundColor: '#fff',
            position: 'relative'
          }}
        />
      </div>

      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* Add Profile Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={handleAddClose}
        title="Add New Account"
        actionLabel="Add"
        onAction={handleAddConfirm}
      >
        <input
          type="text"
          value={newProfileName}
          onChange={(e) => setNewProfileName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAddConfirm()}
          placeholder="e.g., Work, Personal, Client X"
          autoFocus
          style={{
            width: '100%',
            padding: '10px 12px',
            border: '1px solid #dadce0',
            borderRadius: '6px',
            fontSize: '0.95rem',
            outline: 'none',
            boxSizing: 'border-box'
          }}
        />
      </Modal>

      {/* Delete Profile Modal */}
      <Modal
        isOpen={!!showDeleteModal}
        onClose={handleDeleteClose}
        title="Remove Account?"
        actionLabel="Remove"
        onAction={handleDeleteConfirm}
        actionVariant="danger"
      >
        <p style={{ margin: 0, color: '#3c4043', lineHeight: 1.5 }}>
          Are you sure you want to remove this profile? All data (cookies, login sessions, history) will be permanently deleted.
        </p>
      </Modal>
    </div>
  );
};