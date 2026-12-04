import React, { useRef, useState } from 'react';
import { Theme } from '../theme';

interface QuickSite {
  name: string;
  url: string;
  icon: string;
}

const QUICK_SITES: QuickSite[] = [
  { name: 'Gmail', url: 'https://mail.google.com', icon: '📧' },
  { name: 'Drive', url: 'https://drive.google.com', icon: '📁' },
  { name: 'Calendar', url: 'https://calendar.google.com', icon: '📅' },
  { name: 'YouTube', url: 'https://youtube.com', icon: '🎬' },
  { name: 'Maps', url: 'https://maps.google.com', icon: '🗺️' },
  { name: 'Photos', url: 'https://photos.google.com', icon: '🖼️' },
];

interface TopBarProps {
  currentUrl: string;
  addressInput: string;
  isFavorite: boolean;
  onNavigate: (url: string) => void;
  onAddressChange: (value: string) => void;
  onAddressSubmit: (e: React.FormEvent) => void;
  onAddressFocus: (e: React.FocusEvent<HTMLInputElement>) => void;
  onAddressBlur: (e: React.FocusEvent<HTMLInputElement>) => void;
  onGoBack: () => void;
  onGoForward: () => void;
  onToggleFavorite: () => void;
  onQuickSiteClick: (url: string) => void;
  canGoBack: boolean;
  canGoForward: boolean;
  showQuickAccess: boolean;
  theme: Theme;
}

export const TopBar: React.FC<TopBarProps> = ({
  currentUrl,
  addressInput,
  isFavorite,
  onNavigate,
  onAddressChange,
  onAddressSubmit,
  onAddressFocus,
  onAddressBlur,
  onGoBack,
  onGoForward,
  onToggleFavorite,
  onQuickSiteClick,
  canGoBack,
  canGoForward,
  showQuickAccess,
  theme,
}) => {
  const [showQuickSites, setShowQuickSites] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const buttonStyle: React.CSSProperties = {
    padding: `${theme.spacing.xs} ${theme.spacing.md}`,
    border: 'none',
    background: 'none',
    cursor: 'pointer',
    borderRadius: theme.borderRadius.md,
    color: theme.colors.textSecondary,
    fontSize: theme.typography.sizes.lg,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'background-color 0.15s ease',
  };

  return (
    <div style={{
      height: theme.layout.topBarHeight,
      backgroundColor: theme.colors.bgSecondary,
      borderBottom: `1px solid ${theme.colors.borderLight}`,
      display: 'flex',
      alignItems: 'center',
      padding: `0 ${theme.spacing.lg}`,
      gap: theme.spacing.md,
      position: 'relative',
      zIndex: theme.zIndex.base,
      flexShrink: 0,
    }}>
      {/* Nav Buttons */}
      <button
        onClick={onGoBack}
        disabled={!canGoBack}
        title="Back (Alt+Left)"
        style={{
          ...buttonStyle,
          color: canGoBack ? theme.colors.textSecondary : theme.colors.textDisabled,
          cursor: canGoBack ? 'pointer' : 'not-allowed',
        }}
      >
        ←
      </button>
      <button
        onClick={onGoForward}
        disabled={!canGoForward}
        title="Forward (Alt+Right)"
        style={{
          ...buttonStyle,
          color: canGoForward ? theme.colors.textSecondary : theme.colors.textDisabled,
          cursor: canGoForward ? 'pointer' : 'not-allowed',
        }}
      >
        →
      </button>
      <button
        onClick={onToggleFavorite}
        title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        style={{
          ...buttonStyle,
          color: isFavorite ? theme.colors.warning : theme.colors.textSecondary,
        }}
      >
        {isFavorite ? '★' : '☆'}
      </button>

      {/* Address Bar */}
      <form onSubmit={onAddressSubmit} style={{ flex: 1, maxWidth: '700px' }}>
        <input
          type="text"
          value={addressInput}
          onChange={(e) => onAddressChange(e.target.value)}
          onFocus={onAddressFocus}
          onBlur={onAddressBlur}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              onNavigate(e.currentTarget.value);
            }
          }}
          placeholder="Enter URL or search..."
          style={{
            width: '100%',
            padding: `${theme.spacing.xs} ${theme.spacing.lg}`,
            border: `1px solid ${theme.colors.borderMedium}`,
            borderRadius: theme.borderRadius.pill,
            fontSize: theme.typography.sizes.base,
            outline: 'none',
            backgroundColor: theme.colors.bgTertiary,
            color: theme.colors.textPrimary,
            transition: `border ${theme.transitions.fast}, box-shadow ${theme.transitions.fast}, background ${theme.transitions.fast}`,
          }}
        />
      </form>

      {/* Quick Sites Dropdown */}
      {showQuickAccess && (
        <div style={{ position: 'relative' }} ref={dropdownRef}>
          <button
            onClick={() => setShowQuickSites(!showQuickSites)}
            style={{
              padding: `${theme.spacing.xs} ${theme.spacing.lg}`,
              border: `1px solid ${theme.colors.borderMedium}`,
              borderRadius: theme.borderRadius.pill,
              backgroundColor: theme.colors.bgTertiary,
              color: theme.colors.textSecondary,
              fontSize: theme.typography.sizes.sm,
              fontWeight: theme.typography.weights.medium,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: theme.spacing.xs,
            }}
          >
            🔗 Quick Access
          </button>
          {showQuickSites && (
            <div
              style={{
                position: 'absolute',
                bottom: `calc(100% + ${theme.spacing.xs})`,
                right: 0,
                background: theme.colors.bgSecondary,
                border: `1px solid ${theme.colors.borderLight}`,
                borderRadius: theme.borderRadius.xl,
                boxShadow: theme.colors.shadowLg,
                padding: theme.spacing.xs,
                minWidth: '200px',
                zIndex: theme.zIndex.dropdown,
                animation: 'slideUp 0.15s ease',
              }}
            >
              {QUICK_SITES.map(site => (
                <button
                  key={site.url}
                  onClick={() => {
                    onQuickSiteClick(site.url);
                    setShowQuickSites(false);
                  }}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: theme.spacing.md,
                    padding: `${theme.spacing.xs} ${theme.spacing.md}`,
                    border: 'none',
                    background: 'none',
                    cursor: 'pointer',
                    borderRadius: theme.borderRadius.md,
                    fontSize: theme.typography.sizes.base,
                    color: theme.colors.textSecondary,
                    textAlign: 'left',
                    transition: `background ${theme.transitions.fast}`,
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = theme.colors.bgHover)}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <span style={{ fontSize: theme.typography.sizes.lg }}>{site.icon}</span>
                  {site.name}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};