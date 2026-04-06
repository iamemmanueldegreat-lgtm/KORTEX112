// Kortex AI — Design System Colors matched exactly from Figma/Stitch designs
export const COLORS = {
  // Backgrounds
  background: '#050505',
  surface: '#050505',
  surfaceContainer: '#0e0e0e',
  surfaceContainerLow: '#111111',
  surfaceContainerHigh: '#121212',
  surfaceContainerHighest: '#1a1a1a',
  surfaceBright: '#1c1c1c',

  // Primary — Lime
  primary: '#D4FF00',
  primaryContainer: '#D4FF00',
  primaryFixed: '#eaff80',
  primaryFixedDim: '#D4FF00',
  onPrimary: '#000000',
  onPrimaryContainer: '#000000',

  // Secondary
  secondary: '#9093ff',
  secondaryContainer: '#2f2ebe',
  onSecondary: '#000000',
  onSecondaryContainer: '#ccccff',

  // Tertiary
  tertiary: '#ffeb9c',
  tertiaryContainer: '#fcdc43',

  // Surface text
  onSurface: '#ffffff',
  onSurfaceVariant: '#aaaaaa',
  onBackground: '#ffffff',

  // Utility
  outline: '#444444',
  outlineVariant: '#333333',
  error: '#ffb4ab',
  errorContainer: '#93000a',

  // Transparent overlays
  limeGlow: 'rgba(212, 255, 0, 0.1)',
  limeGlowMedium: 'rgba(212, 255, 0, 0.2)',
  limeGlowStrong: 'rgba(212, 255, 0, 0.4)',
  white10: 'rgba(255,255,255,0.1)',
  white20: 'rgba(255,255,255,0.2)',
  white40: 'rgba(255,255,255,0.4)',
  black80: 'rgba(0,0,0,0.8)',
  black90: 'rgba(0,0,0,0.9)',
} as const;

export const FONTS = {
  headline: 'PlusJakartaSans_700Bold',
  headlineBlack: 'PlusJakartaSans_800ExtraBold',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  label: 'SpaceGrotesk_500Medium',
  labelBold: 'SpaceGrotesk_700Bold',
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
} as const;

// Minimum touch target sizes per platform
export const TOUCH_TARGET = {
  ios: 44,
  android: 48,
  default: 48,
} as const;
