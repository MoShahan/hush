import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { useColorScheme as useSystemColorScheme } from 'react-native';

import {
  Colors,
  resolveColorScheme,
  type ColorSchemeName,
  type ThemeColor,
  type ThemePreference,
} from '@/constants/theme';

type ThemeContextValue = {
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
  colorScheme: ColorSchemeName;
  colors: (typeof Colors)[ColorSchemeName];
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({
  children,
  initialPreference = 'system',
}: {
  children: ReactNode;
  initialPreference?: ThemePreference;
}) {
  const systemScheme = useSystemColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference>(initialPreference);

  const setPreference = useCallback((next: ThemePreference) => {
    setPreferenceState(next);
  }, []);

  const colorScheme = resolveColorScheme(preference, systemScheme);
  const colors = Colors[colorScheme];

  const value = useMemo(
    () => ({
      preference,
      setPreference,
      colorScheme,
      colors,
    }),
    [preference, setPreference, colorScheme, colors]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useThemeContext(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useThemeContext must be used within ThemeProvider');
  }
  return context;
}

/** Resolved palette for the active scheme (respects system / light / dark preference). */
export function useThemeColors(): (typeof Colors)[ColorSchemeName] {
  return useThemeContext().colors;
}

export function useThemeColor(key: ThemeColor): string {
  return useThemeContext().colors[key];
}
