import '@/global.css';

import { Link, Stack } from 'expo-router';
import { hideAsync, preventAutoHideAsync } from 'expo-splash-screen';
import { useEffect } from 'react';
import { Pressable } from 'react-native';

import { ThemeSettingsSync } from '@/components/theme-settings-sync';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTheme } from '@/hooks/use-theme';
import { ThemeProvider } from '@/providers/theme-provider';

preventAutoHideAsync();

function RootNavigator() {
  const theme = useTheme();
  const colorScheme = useColorScheme();

  useEffect(() => {
    hideAsync();
  }, []);

  return (
    <Stack
      key={colorScheme}
      screenOptions={{
        headerStyle: { backgroundColor: theme.background },
        headerTintColor: theme.text,
        headerShadowVisible: false,
        contentStyle: { backgroundColor: theme.background },
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          title: 'Hush',
          headerRight: () => (
            <Link href="/settings" asChild>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Open settings"
                hitSlop={8}
                style={{ paddingHorizontal: Spacing.xs }}
              >
                <ThemedText type="default" themeColor="accent">
                  Settings
                </ThemedText>
              </Pressable>
            </Link>
          ),
        }}
      />
      <Stack.Screen name="settings" options={{ title: 'Settings' }} />
      <Stack.Screen
        name="onboarding"
        options={{ headerShown: false, gestureEnabled: false, animation: 'fade' }}
      />
      <Stack.Screen name="schedule/new" options={{ title: 'Add schedule' }} />
      <Stack.Screen name="schedule/[id]" options={{ title: 'Edit schedule' }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider initialPreference="system">
      <ThemeSettingsSync />
      <RootNavigator />
    </ThemeProvider>
  );
}
