import { useCallback } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppearanceControl } from '@/components/appearance-control';
import { SettingsToggleRow } from '@/components/settings-toggle-row';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing, type ThemePreference } from '@/constants/theme';
import { useSettings } from '@/hooks/use-settings';
import { useThemeContext } from '@/providers/theme-provider';

export default function SettingsScreen() {
  const { settings, loading, update } = useSettings();
  const { setPreference } = useThemeContext();

  const patch = useCallback(
    (partial: Parameters<typeof update>[0]) => {
      void update(partial);
    },
    [update]
  );

  const handleAppearanceChange = useCallback(
    (theme: ThemePreference) => {
      setPreference(theme);
      patch({ theme });
    },
    [patch, setPreference]
  );

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={styles.content}
          contentInsetAdjustmentBehavior="automatic"
        >
          <View style={styles.section}>
            <ThemedText type="smallBold" themeColor="textSecondary" style={styles.sectionLabel}>
              Quiet behavior
            </ThemedText>
            {loading ? (
              <ThemedText themeColor="textSecondary">Loading…</ThemedText>
            ) : (
              <>
                <SettingsToggleRow
                  title="Restore previous sound"
                  description="When a quiet window ends, put the ringer back how it was."
                  value={settings.restorePreviousMode}
                  onChange={(restorePreviousMode) => patch({ restorePreviousMode })}
                  accessibilityLabel="Restore previous sound mode"
                  accessibilityHint="When a quiet window ends, put the ringer back how it was"
                />
                <SettingsToggleRow
                  title="Notify on quiet change"
                  description="Local notification when quiet starts or ends."
                  value={settings.notifyOnQuietChange}
                  onChange={(notifyOnQuietChange) => patch({ notifyOnQuietChange })}
                  accessibilityLabel="Notify when quiet starts or ends"
                  accessibilityHint="Shows a local notification when quiet starts or ends"
                />
              </>
            )}
          </View>

          <View style={styles.section}>
            <ThemedText type="smallBold" themeColor="textSecondary" style={styles.sectionLabel}>
              Display
            </ThemedText>
            {loading ? null : (
              <AppearanceControl value={settings.theme} onChange={handleAppearanceChange} />
            )}
          </View>

          <View style={styles.section}>
            <ThemedText type="smallBold" themeColor="textSecondary" style={styles.sectionLabel}>
              Privacy
            </ThemedText>
            <ThemedText themeColor="textSecondary" style={styles.privacy}>
              All data stays on this device. Hush does not use accounts or cloud sync.
            </ThemedText>
          </View>
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xxl,
    gap: Spacing.xl,
  },
  section: {
    gap: Spacing.sm,
  },
  sectionLabel: {
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: Spacing.xs,
  },
  privacy: {
    fontSize: 15,
    lineHeight: 22,
  },
});
