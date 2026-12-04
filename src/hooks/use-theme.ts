/**
 * Resolved Hush theme colors for the active light/dark scheme.
 * Preference (system / light / dark) is owned by ThemeProvider.
 */

import { useThemeColors } from '@/providers/theme-provider';

/** Current palette tokens for styling screens and components. */
export function useTheme() {
  return useThemeColors();
}
