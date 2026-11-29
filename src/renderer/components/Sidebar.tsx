import React from 'react';
import { Profile } from '../../common/types';
import { theme } from '../theme';
import { Modal } from './Modal';

interface SidebarProps {
  profiles: Profile[];
  activeId: string | null;
  favorites: string[];
  onSwitchProfile: (id: string) => void;
  onAddProfile: (name: string) => void;
  onRemoveProfile: (id: string) => void;
  onNavigate: (url: string) => void;
  onRemoveFavorite: (url: string) => void;
  showAddModal: boolean;
  onAddModalClose: () => void;
  showDeleteModal: string | null;
  onDeleteModalClose: () => void;
  onAddConfirm: () => void;
  onDeleteConfirm: () => void;
  newProfileName: string;
  setNewProfileName: (name: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  profiles,
  activeId,
  favorites,
  onSwitchProfile,
  onAddProfile,
  onRemoveProfile,
  onNavigate,
  onRemoveFavorite,
  showAddModal,
  onAddModalClose,
  showDeleteModal,
  onDeleteModalClose,
  onAddConfirm,
  onDeleteConfirm,
  newProfileName,
  setNewProfileName,
}) => {
  const activeProfile = profiles.find(p => p.id === activeId);

  return (
    <div style={{
      width: theme.layout.sidebarWidth,
      height: `calc(100vh - ${theme.layout.topBarHeight})`,
      backgroundColor: theme.colors.bgSecondary,
      borderRight: `1px solid ${theme.colors.borderLight}`,
      display: 'flex',
      flexDirection: 'column',
      userSelect: 'none',
      flexShrink: 0,
    }}>
      {/* Header */}
      <div style={{
        padding: `${theme.spacing.xl} ${theme.spacing.lg} ${theme.spacing.md} ${theme.spacing.lg}`,
        borderBottom: `1px solid ${theme.colors.borderLight}`,
      }}>
        <h2 style={{
          margin: 0,
          fontSize: theme.typography.sizes.xl,
          color: theme.colors.primary,
          fontWeight: theme.typography.weights.semibold,
          display: 'flex',
          alignItems: 'center',
          gap: theme.spacing.xs,
        }}>
          <span>🌐</span> Google Profiles
        </h2>
        <div style={{
          fontSize: theme.typography.sizes.xs,
          color: theme.colors.textMuted,
          marginTop: theme.spacing.xs,
        }}>
          Isolated sessions, zero data leak
        </div>
      </div>

      {/* Profiles List */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: theme.spacing.md,
      }}>
        {profiles.map((p, index) => {
          const isActive = activeId === p.id;
          return (
            <div
              key={p.id}
              onClick={() => onSwitchProfile(p.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: `${theme.spacing.xs} ${theme.spacing.md}`,
                borderRadius: theme.borderRadius.md,
                cursor: 'pointer',
                marginBottom: theme.spacing.xs,
                backgroundColor: isActive ? theme.colors.primaryLight : 'transparent',
                color: isActive ? theme.colors.primary : theme.colors.textSecondary,
                fontWeight: isActive ? theme.typography.weights.semibold : theme.typography.weights.normal,
                transition: `background ${theme.transitions.fast}`,
                position: 'relative',
              }}
            >
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: theme.borderRadius.circle,
                backgroundColor: isActive ? theme.colors.primary : theme.colors.borderMedium,
                color: isActive ? theme.colors.textOnPrimary : theme.colors.textSecondary,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: theme.typography.sizes.base,
                fontWeight: theme.typography.weights.semibold,
                marginRight: theme.spacing.md,
                flexShrink: 0,
              }}>
                {p.name.charAt(0).toUpperCase()}
              </div>

              <div style={{ flex: 1, overflow: 'hidden' }}>
                <div style={{
                  fontSize: theme.typography.sizes.base,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}>
                  {p.name}
                </div>
                <div style={{
                  fontSize: theme.typography.sizes.xs,
                  color: theme.colors.textMuted,
                  opacity: 0.8,
                }}>
                  Ctrl+{index + 1}
                </div>
              </div>

              {profiles.length > 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveProfile(p.id);
                  }}
                  title="Remove profile"
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: theme.colors.textMuted,
                    fontSize: theme.typography.sizes.base,
                    padding: `${theme.spacing.xs} ${theme.spacing.xs}`,
                    borderRadius: theme.borderRadius.sm,
                    opacity: 0.6,
                    transition: 'opacity 0.15s ease',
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
        marginTop: theme.spacing.lg,
        padding: `${theme.spacing.md} ${theme.spacing.md} ${theme.spacing.md} ${theme.spacing.md}`,
        borderTop: `1px solid ${theme.colors.borderLight}`,
        overflowY: 'auto',
      }}>
        {favorites.length > 0 ? (
          <>
            <div style={{
              fontSize: theme.typography.sizes.base,
              color: theme.colors.textPrimary,
              fontWeight: theme.typography.weights.medium,
              marginBottom: theme.spacing.md,
            }}>
              Favoritos
            </div>
            {favorites.map((url) => (
              <div
                key={url}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  padding: '2px 0',
                  position: 'relative',
                }}
              >
                <button
                  onClick={() => onNavigate(url)}
                  title={url}
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    gap: theme.spacing.md,
                    padding: `${theme.spacing.xs} ${theme.spacing.md}`,
                    border: 'none',
                    background: 'none',
                    cursor: 'pointer',
                    borderRadius: theme.borderRadius.md,
                    fontSize: theme.typography.sizes.sm,
                    color: theme.colors.textSecondary,
                    textAlign: 'left',
                    transition: `background ${theme.transitions.fast}`,
                    overflow: 'hidden',
                    whiteSpace: 'nowrap',
                    textOverflow: 'ellipsis',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = theme.colors.bgHover)}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <span style={{ fontSize: theme.typography.sizes.base, width: '20px', textAlign: 'center' }}>🔖</span>
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {url.replace(/^https?:\/\/(www\.)?/, '').substring(0, 30)}
                  </span>
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveFavorite(url);
                  }}
                  style={{
                    padding: `${theme.spacing.xs} ${theme.spacing.xs}`,
                    border: 'none',
                    background: 'none',
                    cursor: 'pointer',
                    color: theme.colors.textMuted,
                    opacity: 0.5,
                    transition: 'opacity 0.15s ease',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')}
                  onMouseLeave={(e) => (e.currentTarget.style.opacity = '0.5')}
                >
                  ✕
                </button>
              </div>
            ))}
          </>
        ) : (
          <div style={{
            fontSize: theme.typography.sizes.sm,
            color: theme.colors.textMuted,
            textAlign: 'center',
            padding: theme.spacing.lg,
            opacity: 0.7,
          }}>
            Nenhum favorito salvo
          </div>
        )}
      </div>

      {/* Footer / Add Button */}
      <div style={{
        padding: theme.spacing.lg,
        borderTop: `1px solid ${theme.colors.borderLight}`,
        backgroundColor: theme.colors.bgTertiary,
      }}>
        <button
          onClick={() => {
            setNewProfileName('');
            onAddModalClose();
          }}
          style={{
            width: '100%',
            padding: `${theme.spacing.xs} ${theme.spacing.md}`,
            backgroundColor: theme.colors.primary,
            color: theme.colors.textOnPrimary,
            border: 'none',
            borderRadius: theme.borderRadius.md,
            fontSize: theme.typography.sizes.base,
            fontWeight: theme.typography.weights.medium,
            cursor: 'pointer',
            boxShadow: theme.colors.shadowSm,
            transition: `background ${theme.transitions.fast}`,
          }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = theme.colors.primaryHover)}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = theme.colors.primary)}
        >
          + Add Account
        </button>
      </div>

      {/* Add Profile Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={onAddModalClose}
        title="Add New Account"
        actionLabel="Add"
        onAction={onAddConfirm}
      >
        <input
          type="text"
          value={newProfileName}
          onChange={(e) => setNewProfileName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && onAddConfirm()}
          placeholder="e.g., Work, Personal, Client X"
          autoFocus
          style={{
            width: '100%',
            padding: `${theme.spacing.xs} ${theme.spacing.md}`,
            border: `1px solid ${theme.colors.borderMedium}`,
            borderRadius: theme.borderRadius.md,
            fontSize: theme.typography.sizes.md,
            outline: 'none',
            boxSizing: 'border-box',
          }}
        />
      </Modal>

      {/* Delete Profile Modal */}
      <Modal
        isOpen={!!showDeleteModal}
        onClose={onDeleteModalClose}
        title="Remove Account?"
        actionLabel="Remove"
        onAction={onDeleteConfirm}
        actionVariant="danger"
      >
        <p style={{ margin: 0, color: theme.colors.textSecondary, lineHeight: 1.5 }}>
          Are you sure you want to remove this profile? All data (cookies, login sessions, history) will be permanently deleted.
        </p>
      </Modal>
    </div>
  );
};