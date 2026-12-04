/**
 * Web entry for effective light/dark scheme (same as native via ThemeProvider).
 */

import { useThemeContext } from '@/providers/theme-provider';

/** Returns `'light'` or `'dark'` for the active appearance. */
export function useColorScheme() {
  return useThemeContext().colorScheme;
}
