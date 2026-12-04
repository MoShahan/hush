/**
 * Resolved Hush theme colors for the active light/dark scheme.
 * Preference (system / light / dark) is owned by ThemeProvider.
 */

import { useThemeColors } from '@/providers/theme-provider';

export function useTheme() {
  return useThemeColors();
}
