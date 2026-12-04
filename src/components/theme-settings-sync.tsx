import { useEffect } from 'react';

import { useSettings } from '@/hooks/use-settings';
import { useThemeContext } from '@/providers/theme-provider';

/** Applies persisted AppSettings.theme to ThemeProvider (settings is source of truth). */
export function ThemeSettingsSync() {
  const { settings, loading } = useSettings();
  const { setPreference } = useThemeContext();

  useEffect(() => {
    if (loading) {
      return;
    }
    setPreference(settings.theme);
  }, [loading, setPreference, settings.theme]);

  return null;
}
