import { useThemeContext } from '@/providers/theme-provider';

/** Effective color scheme after applying user preference (system / light / dark). */
export function useColorScheme() {
  return useThemeContext().colorScheme;
}
