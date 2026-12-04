import { SegmentedControl } from '@expo/ui/community/segmented-control';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing, type ThemePreference } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { hapticSelection } from '@/utils/haptics';

const APPEARANCE_VALUES = ['System', 'Light', 'Dark'] as const;
const APPEARANCE_PREFERENCES: ThemePreference[] = ['system', 'light', 'dark'];

type AppearanceControlProps = {
  value: ThemePreference;
  onChange: (value: ThemePreference) => void;
};

export function AppearanceControl({ value, onChange }: AppearanceControlProps) {
  const theme = useTheme();
  const selectedIndex = Math.max(0, APPEARANCE_PREFERENCES.indexOf(value));

  return (
    <View
      style={[
        styles.wrap,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
        },
      ]}
    >
      <View style={styles.copy}>
        <ThemedText type="headline">Appearance</ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.caption}>
          Match the system theme or lock light / dark.
        </ThemedText>
      </View>
      <SegmentedControl
        values={[...APPEARANCE_VALUES]}
        selectedIndex={selectedIndex}
        tintColor={theme.accent}
        accessibilityLabel="Appearance, system light or dark"
        onChange={(event) => {
          hapticSelection();
          const index = event.nativeEvent.selectedSegmentIndex;
          const next = APPEARANCE_PREFERENCES[index] ?? 'system';
          onChange(next);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: Spacing.md,
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing.lg,
  },
  copy: {
    gap: Spacing.xs,
  },
  caption: {
    fontSize: 14,
    lineHeight: 20,
  },
});
