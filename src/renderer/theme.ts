export type ThemeMode = 'light' | 'dark';

export interface ThemeColors {
  // Primary
  primary: string;
  primaryHover: string;
  primaryLight: string;
  primaryText: string;

  // Neutral
  bgPrimary: string;
  bgSecondary: string;
  bgTertiary: string;
  bgHover: string;
  bgActive: string;

  // Borders
  borderLight: string;
  borderMedium: string;
  borderFocus: string;

  // Text
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textDisabled: string;
  textOnPrimary: string;

  // Status
  danger: string;
  dangerHover: string;
  dangerLight: string;
  success: string;
  warning: string;
  info: string;

  // Shadows
  shadowSm: string;
  shadowMd: string;
  shadowLg: string;
  shadowXl: string;
  shadowFocus: string;

  // Overlay
  overlay: string;
}

export interface Theme {
  colors: ThemeColors;
  spacing: {
    xs: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
    xxl: string;
  };
  borderRadius: {
    sm: string;
    md: string;
    lg: string;
    xl: string;
    pill: string;
    circle: string;
  };
  typography: {
    fontFamily: string;
    sizes: {
      xs: string;
      sm: string;
      base: string;
      md: string;
      lg: string;
      xl: string;
      xxl: string;
    };
    weights: {
      normal: number;
      medium: number;
      semibold: number;
      bold: number;
    };
  };
  transitions: {
    fast: string;
    normal: string;
    slow: string;
  };
  zIndex: {
    base: number;
    dropdown: number;
    modal: number;
    tooltip: number;
  };
  layout: {
    sidebarWidth: string;
    topBarHeight: string;
  };
}

const baseSpacing = {
  xs: '4px',
  sm: '8px',
  md: '12px',
  lg: '16px',
  xl: '20px',
  xxl: '24px',
};

const baseBorderRadius = {
  sm: '4px',
  md: '6px',
  lg: '8px',
  xl: '12px',
  pill: '24px',
  circle: '50%',
};

const baseTypography = {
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
};

const baseTransitions = {
  fast: '0.15s ease',
  normal: '0.2s ease',
  slow: '0.3s ease',
};

const baseZIndex = {
  base: 1,
  dropdown: 10,
  modal: 1000,
  tooltip: 1100,
};

const baseLayout = {
  sidebarWidth: '260px',
  topBarHeight: '50px',
};

const lightColors: ThemeColors = {
  primary: '#1a73e8',
  primaryHover: '#1557b0',
  primaryLight: '#e8f0fe',
  primaryText: '#1a73e8',

  bgPrimary: '#f0f2f5',
  bgSecondary: '#ffffff',
  bgTertiary: '#f8f9fa',
  bgHover: '#f1f3f4',
  bgActive: '#e8f0fe',

  borderLight: '#e1e4e8',
  borderMedium: '#dadce0',
  borderFocus: '#1a73e8',

  textPrimary: '#202124',
  textSecondary: '#3c4043',
  textMuted: '#5f6368',
  textDisabled: '#9aa0a6',
  textOnPrimary: '#ffffff',

  danger: '#d93025',
  dangerHover: '#c5221f',
  dangerLight: '#fce8e6',
  success: '#1e8e3e',
  warning: '#f9ab00',
  info: '#1a73e8',

  shadowSm: '0 1px 2px rgba(0,0,0,0.1)',
  shadowMd: '0 4px 12px rgba(0,0,0,0.08)',
  shadowLg: '0 8px 24px rgba(0,0,0,0.12)',
  shadowXl: '0 12px 40px rgba(0,0,0,0.15)',
  shadowFocus: '0 0 0 3px rgba(26,115,232,0.15)',

  overlay: 'rgba(0,0,0,0.4)',
};

const darkColors: ThemeColors = {
  primary: '#8ab4f8',
  primaryHover: '#aecbfa',
  primaryLight: '#1e2d3d',
  primaryText: '#8ab4f8',

  bgPrimary: '#1a1d21',
  bgSecondary: '#202328',
  bgTertiary: '#292c32',
  bgHover: '#2d3138',
  bgActive: '#1e2d3d',

  borderLight: '#2d3138',
  borderMedium: '#3c4043',
  borderFocus: '#8ab4f8',

  textPrimary: '#e8eaed',
  textSecondary: '#bdc1c6',
  textMuted: '#80868b',
  textDisabled: '#5f6368',
  textOnPrimary: '#202124',

  danger: '#f28b82',
  dangerHover: '#f5a9a3',
  dangerLight: '#3d1e1e',
  success: '#81c995',
  warning: '#fdd663',
  info: '#8ab4f8',

  shadowSm: '0 1px 2px rgba(0,0,0,0.3)',
  shadowMd: '0 4px 12px rgba(0,0,0,0.4)',
  shadowLg: '0 8px 24px rgba(0,0,0,0.5)',
  shadowXl: '0 12px 40px rgba(0,0,0,0.6)',
  shadowFocus: '0 0 0 3px rgba(138,180,248,0.3)',

  overlay: 'rgba(0,0,0,0.6)',
};

export function createTheme(mode: ThemeMode): Theme {
  return {
    colors: mode === 'dark' ? darkColors : lightColors,
    spacing: baseSpacing,
    borderRadius: baseBorderRadius,
    typography: baseTypography,
    transitions: baseTransitions,
    zIndex: baseZIndex,
    layout: baseLayout,
  };
}

export const lightTheme = createTheme('light');
export const darkTheme = createTheme('dark');