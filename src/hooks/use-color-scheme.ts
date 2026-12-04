/**
 * Effective light/dark scheme after applying the user's theme preference.
 */

import { useThemeContext } from '@/providers/theme-provider';

/** Returns `'light'` or `'dark'` for the active appearance. */
export function useColorScheme() {
  return useThemeContext().colorScheme;
}
