import React from 'react';
import { Theme } from '../theme';

export interface AppSettings {
  theme: 'light' | 'dark';
  sidebarWidth: number;
  showQuickAccess: boolean;
  showFavorites: boolean;
  compactMode: boolean;
  language: string;
}

interface SettingsProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onChange: (settings: Partial<AppSettings>) => void;
  onReset: () => void;
  theme: Theme;
}

const THEME_OPTIONS = [
  { value: 'light', label: 'Light', icon: '☀️' },
  { value: 'dark', label: 'Dark', icon: '🌙' },
];

const LANGUAGE_OPTIONS = [
  { value: 'pt-BR', label: 'Português (Brasil)' },
  { value: 'en-US', label: 'English (US)' },
  { value: 'es-ES', label: 'Español' },
  { value: 'fr-FR', label: 'Français' },
];

export const Settings: React.FC<SettingsProps> = ({
  isOpen,
  onClose,
  settings,
  onChange,
  onReset,
  theme,
}) => {
  if (!isOpen) return null;

  const handleThemeChange = (value: 'light' | 'dark') => {
    onChange({ theme: value });
  };

  const handleSidebarWidthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const width = Math.max(200, Math.min(400, parseInt(e.target.value) || 260));
    onChange({ sidebarWidth: width });
  };

  const handleToggle = (key: keyof AppSettings, value: boolean) => {
    onChange({ [key]: value });
  };

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChange({ language: e.target.value });
  };

  const overlayStyle: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: theme.colors.overlay,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: theme.zIndex.modal,
    animation: 'fadeIn 0.15s ease',
  };

  const contentStyle: React.CSSProperties = {
    background: theme.colors.bgSecondary,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.xxl,
    minWidth: '480px',
    maxWidth: '560px',
    maxHeight: '85vh',
    overflowY: 'auto',
    boxShadow: theme.colors.shadowXl,
    animation: 'slideUp 0.2s ease',
  };

  const sectionStyle: React.CSSProperties = {
    marginBottom: theme.spacing.xl,
    paddingBottom: theme.spacing.xl,
    borderBottom: `1px solid ${theme.colors.borderLight}`,
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.medium,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: `${theme.spacing.xs} ${theme.spacing.md}`,
    border: `1px solid ${theme.colors.borderMedium}`,
    borderRadius: theme.borderRadius.md,
    fontSize: theme.typography.sizes.base,
    outline: 'none',
    backgroundColor: theme.colors.bgSecondary,
    color: theme.colors.textPrimary,
    boxSizing: 'border-box',
    transition: `border ${theme.transitions.fast}, box-shadow ${theme.transitions.fast}`,
  };

  const toggleStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: `${theme.spacing.xs} 0`,
  };

  const toggleLabelStyle: React.CSSProperties = {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.textPrimary,
  };

  const toggleDescriptionStyle: React.CSSProperties = {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.textMuted,
    marginTop: '2px',
  };

  const buttonRowStyle: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.xl,
  };

  const buttonBaseStyle: React.CSSProperties = {
    padding: `${theme.spacing.xs} ${theme.spacing.lg}`,
    borderRadius: theme.borderRadius.md,
    fontSize: theme.typography.sizes.base,
    fontWeight: theme.typography.weights.medium,
    cursor: 'pointer',
    border: 'none',
  };

  const actualOnClose = () => {
    onClose();
    window.electron.setOverlayOpen(false);
  };

  return (
    <div style={overlayStyle} onClick={actualOnClose}>
      <div style={contentStyle} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: theme.spacing.xl }}>
          <h2 style={{ margin: 0, fontSize: theme.typography.sizes.xxl, color: theme.colors.textPrimary, fontWeight: theme.typography.weights.semibold }}>
            Settings
          </h2>
          <button
            onClick={actualOnClose}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              fontSize: theme.typography.sizes.xl,
              color: theme.colors.textMuted,
              padding: theme.spacing.xs,
              lineHeight: 1,
            }}
          >
            ✕
          </button>
        </div>

        {/* Appearance Section */}
        <div style={sectionStyle}>
          <h3 style={{ margin: `0 0 ${theme.spacing.md} 0`, fontSize: theme.typography.sizes.lg, color: theme.colors.textPrimary, fontWeight: theme.typography.weights.semibold }}>
            🎨 Appearance
          </h3>

          {/* Theme Selector */}
          <div style={{ marginBottom: theme.spacing.md }}>
            <label style={labelStyle}>Theme</label>
            <div style={{ display: 'flex', gap: theme.spacing.md }}>
              {THEME_OPTIONS.map(option => (
                <button
                  key={option.value}
                  onClick={() => handleThemeChange(option.value as 'light' | 'dark')}
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: theme.spacing.xs,
                    padding: `${theme.spacing.md} ${theme.spacing.lg}`,
                    border: `2px solid ${settings.theme === option.value ? theme.colors.borderFocus : theme.colors.borderMedium}`,
                    borderRadius: theme.borderRadius.lg,
                    backgroundColor: settings.theme === option.value ? theme.colors.primaryLight : theme.colors.bgTertiary,
                    color: settings.theme === option.value ? theme.colors.primary : theme.colors.textSecondary,
                    cursor: 'pointer',
                    transition: `all ${theme.transitions.fast}`,
                  }}
                  onMouseEnter={(e) => {
                    if (settings.theme !== option.value) {
                      e.currentTarget.style.borderColor = theme.colors.borderFocus;
                      e.currentTarget.style.backgroundColor = theme.colors.bgHover;
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (settings.theme !== option.value) {
                      e.currentTarget.style.borderColor = theme.colors.borderMedium;
                      e.currentTarget.style.backgroundColor = theme.colors.bgTertiary;
                    }
                  }}
                >
                  <span style={{ fontSize: '2rem' }}>{option.icon}</span>
                  <span style={{ fontWeight: theme.typography.weights.medium }}>{option.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Sidebar Width */}
          <div style={{ marginBottom: theme.spacing.md }}>
            <label style={labelStyle}>
              Sidebar Width: {settings.sidebarWidth}px
            </label>
            <input
              type="range"
              min="200"
              max="400"
              value={settings.sidebarWidth}
              onChange={(e) => onChange({ sidebarWidth: parseInt(e.target.value) })}
              style={{
                width: '100%',
                accentColor: theme.colors.primary,
              }}
            />
            <input
              type="number"
              min="200"
              max="400"
              value={settings.sidebarWidth}
              onChange={handleSidebarWidthChange}
              style={{
                ...inputStyle,
                width: '120px',
                marginTop: theme.spacing.xs,
              }}
            />
          </div>
        </div>

        {/* Interface Section */}
        <div style={sectionStyle}>
          <h3 style={{ margin: `0 0 ${theme.spacing.md} 0`, fontSize: theme.typography.sizes.lg, color: theme.colors.textPrimary, fontWeight: theme.typography.weights.semibold }}>
            🖥️ Interface
          </h3>

          <div style={toggleStyle}>
            <div>
              <div style={toggleLabelStyle}>Show Quick Access</div>
              <div style={toggleDescriptionStyle}>Show Quick Access dropdown in top bar</div>
            </div>
            <label style={{ cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={settings.showQuickAccess}
                onChange={(e) => handleToggle('showQuickAccess', e.target.checked)}
                style={{
                  width: '20px',
                  height: '20px',
                  accentColor: theme.colors.primary,
                  cursor: 'pointer',
                }}
              />
            </label>
          </div>

          <div style={toggleStyle}>
            <div>
              <div style={toggleLabelStyle}>Show Favorites</div>
              <div style={toggleDescriptionStyle}>Show favorites section in sidebar</div>
            </div>
            <label style={{ cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={settings.showFavorites}
                onChange={(e) => handleToggle('showFavorites', e.target.checked)}
                style={{
                  width: '20px',
                  height: '20px',
                  accentColor: theme.colors.primary,
                  cursor: 'pointer',
                }}
              />
            </label>
          </div>

          <div style={toggleStyle}>
            <div>
              <div style={toggleLabelStyle}>Compact Mode</div>
              <div style={toggleDescriptionStyle}>Reduce spacing for more content</div>
            </div>
            <label style={{ cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={settings.compactMode}
                onChange={(e) => handleToggle('compactMode', e.target.checked)}
                style={{
                  width: '20px',
                  height: '20px',
                  accentColor: theme.colors.primary,
                  cursor: 'pointer',
                }}
              />
            </label>
          </div>
        </div>

        {/* Language Section */}
        <div style={sectionStyle}>
          <h3 style={{ margin: `0 0 ${theme.spacing.md} 0`, fontSize: theme.typography.sizes.lg, color: theme.colors.textPrimary, fontWeight: theme.typography.weights.semibold }}>
            🌐 Language
          </h3>
          <div style={{ marginBottom: theme.spacing.md }}>
            <label style={labelStyle}>Language</label>
            <select
              value={settings.language}
              onChange={handleLanguageChange}
              style={{
                ...inputStyle,
                cursor: 'pointer',
              }}
            >
              {LANGUAGE_OPTIONS.map(lang => (
                <option key={lang.value} value={lang.value}>
                  {lang.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Actions Section */}
        <div style={{ marginBottom: theme.spacing.md }}>
          <h3 style={{ margin: `0 0 ${theme.spacing.md} 0`, fontSize: theme.typography.sizes.lg, color: theme.colors.textPrimary, fontWeight: theme.typography.weights.semibold }}>
            🔧 Actions
          </h3>
          <button
            onClick={onReset}
            style={{
              ...buttonBaseStyle,
              backgroundColor: theme.colors.bgSecondary,
              color: theme.colors.textSecondary,
              border: `1px solid ${theme.colors.borderMedium}`,
              width: '100%',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = theme.colors.bgHover;
              e.currentTarget.style.borderColor = theme.colors.borderFocus;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = theme.colors.bgSecondary;
              e.currentTarget.style.borderColor = theme.colors.borderMedium;
            }}
          >
            Reset to Defaults
          </button>
        </div>

        {/* Footer Buttons */}
        <div style={buttonRowStyle}>
          <button
            onClick={onClose}
            style={{
              ...buttonBaseStyle,
              backgroundColor: theme.colors.bgSecondary,
              color: theme.colors.textSecondary,
              border: `1px solid ${theme.colors.borderMedium}`,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = theme.colors.bgHover;
              e.currentTarget.style.borderColor = theme.colors.borderFocus;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = theme.colors.bgSecondary;
              e.currentTarget.style.borderColor = theme.colors.borderMedium;
            }}
          >
            Cancel
          </button>
          <button
            onClick={() => { onClose(); }}
            style={{
              ...buttonBaseStyle,
              backgroundColor: theme.colors.primary,
              color: theme.colors.textOnPrimary,
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = theme.colors.primaryHover)}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = theme.colors.primary)}
          >
            Done
          </button>
        </div>
      </div>
      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
};