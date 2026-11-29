import React from 'react';
import { Theme } from '../theme';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  actionVariant?: 'primary' | 'danger';
  theme: Theme;
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  actionLabel,
  onAction,
  actionVariant = 'primary',
  theme,
}) => {
  if (!isOpen) return null;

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
    minWidth: '340px',
    maxWidth: '420px',
    boxShadow: theme.colors.shadowXl,
    animation: 'slideUp 0.2s ease',
  };

  const buttonBaseStyle: React.CSSProperties = {
    padding: `${theme.spacing.xs} ${theme.spacing.lg}`,
    borderRadius: theme.borderRadius.md,
    fontSize: theme.typography.sizes.base,
    fontWeight: theme.typography.weights.medium,
    cursor: 'pointer',
    border: 'none',
  };

  return (
    <div style={overlayStyle} onClick={onClose}>
      <div style={contentStyle} onClick={(e) => e.stopPropagation()}>
        <h3 style={{
          margin: `0 0 ${theme.spacing.lg} 0`,
          fontSize: theme.typography.sizes.xl,
          color: theme.colors.textPrimary,
          fontWeight: theme.typography.weights.semibold,
        }}>
          {title}
        </h3>
        {children}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: theme.spacing.sm, marginTop: theme.spacing.xl }}>
          <button
            onClick={onClose}
            style={{
              ...buttonBaseStyle,
              backgroundColor: theme.colors.bgSecondary,
              color: theme.colors.textSecondary,
              border: `1px solid ${theme.colors.borderMedium}`,
            }}
          >
            Cancel
          </button>
          {actionLabel && onAction && (
            <button
              onClick={() => { onAction(); onClose(); }}
              style={{
                ...buttonBaseStyle,
                backgroundColor: actionVariant === 'danger' ? theme.colors.danger : theme.colors.primary,
                color: theme.colors.textOnPrimary,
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