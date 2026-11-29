export const theme = {
  colors: {
    // Primary
    primary: '#1a73e8',
    primaryHover: '#1557b0',
    primaryLight: '#e8f0fe',
    primaryText: '#1a73e8',

    // Neutral
    bgPrimary: '#f0f2f5',
    bgSecondary: '#ffffff',
    bgTertiary: '#f8f9fa',
    bgHover: '#f1f3f4',
    bgActive: '#e8f0fe',

    // Borders
    borderLight: '#e1e4e8',
    borderMedium: '#dadce0',
    borderFocus: '#1a73e8',

    // Text
    textPrimary: '#202124',
    textSecondary: '#3c4043',
    textMuted: '#5f6368',
    textDisabled: '#9aa0a6',
    textOnPrimary: '#ffffff',

    // Status
    danger: '#d93025',
    dangerHover: '#c5221f',
    dangerLight: '#fce8e6',
    success: '#1e8e3e',
    warning: '#f9ab00',
    info: '#1a73e8',

    // Shadows
    shadowSm: '0 1px 2px rgba(0,0,0,0.1)',
    shadowMd: '0 4px 12px rgba(0,0,0,0.08)',
    shadowLg: '0 8px 24px rgba(0,0,0,0.12)',
    shadowXl: '0 12px 40px rgba(0,0,0,0.15)',
    shadowFocus: '0 0 0 3px rgba(26,115,232,0.15)',

    // Overlay
    overlay: 'rgba(0,0,0,0.4)',
  },

  spacing: {
    xs: '4px',
    sm: '8px',
    md: '12px',
    lg: '16px',
    xl: '20px',
    xxl: '24px',
  },

  borderRadius: {
    sm: '4px',
    md: '6px',
    lg: '8px',
    xl: '12px',
    pill: '24px',
    circle: '50%',
  },

  typography: {
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    sizes: {
      xs: '0.7rem',
      sm: '0.8rem',
      base: '0.9rem',
      md: '0.95rem',
      lg: '1rem',
      xl: '1.1rem',
      xxl: '1.25rem',
    },
    weights: {
      normal: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
    },
  },

  transitions: {
    fast: '0.15s ease',
    normal: '0.2s ease',
    slow: '0.3s ease',
  },

  zIndex: {
    base: 1,
    dropdown: 10,
    modal: 1000,
    tooltip: 1100,
  },

  layout: {
    sidebarWidth: '260px',
    topBarHeight: '50px',
  },
} as const;

export type Theme = typeof theme;