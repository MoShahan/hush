/**
 * Hush design tokens - single source of truth for color, space, type, and radius.
 * Accent: deep teal (#0F766E family). Prefer these tokens over hardcoded values.
 */

import { Platform } from 'react-native';

export type ColorSchemeName = 'light' | 'dark';
export type ThemePreference = 'system' | ColorSchemeName;

/** Brand accent (matches app.json primaryColor / splash). */
export const Brand = {
  accent: '#0F766E',
  accentSoft: '#CCFBF1',
  accentDeep: '#115E59',
  accentMutedDark: '#134E4A',
} as const;

export const Colors = {
  light: {
    text: '#0F172A',
    textSecondary: '#64748B',
    background: '#F8FAFC',
    surface: '#FFFFFF',
    surfaceMuted: '#F1F5F9',
    border: '#E2E8F0',
    accent: Brand.accent,
    accentMuted: Brand.accentSoft,
    onAccent: '#FFFFFF',
    danger: '#DC2626',
    success: '#059669',
    // Aliases used by existing themed components
    backgroundElement: '#F1F5F9',
    backgroundSelected: '#E2E8F0',
  },
  dark: {
    text: '#F8FAFC',
    textSecondary: '#94A3B8',
    background: '#0B1220',
    surface: '#111827',
    surfaceMuted: '#1E293B',
    border: '#334155',
    accent: '#2DD4BF',
    accentMuted: Brand.accentMutedDark,
    onAccent: '#042F2E',
    danger: '#F87171',
    success: '#34D399',
    backgroundElement: '#1E293B',
    backgroundSelected: '#334155',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

/** 4-point spacing scale. Prefer semantic keys; numbered keys kept for compatibility. */
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Radius = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
} as const;

export const Typography = {
  caption: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500' as const,
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '500' as const,
  },
  bodyBold: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '700' as const,
  },
  headline: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '600' as const,
  },
  title: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700' as const,
  },
  display: {
    fontSize: 40,
    lineHeight: 44,
    fontWeight: '700' as const,
  },
  /** Large schedule times - use tabular nums where supported. */
  time: {
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '600' as const,
    fontVariant: ['tabular-nums'] as const,
  },
} as const;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const MaxContentWidth = 800;

export function resolveColorScheme(
  preference: ThemePreference,
  systemScheme: ColorSchemeName | null | undefined
): ColorSchemeName {
  if (preference === 'light' || preference === 'dark') {
    return preference;
  }

  return systemScheme === 'dark' ? 'dark' : 'light';
}
