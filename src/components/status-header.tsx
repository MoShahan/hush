import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type StatusHeaderProps = {
  isQuiet: boolean;
  /** e.g. "until 6:00 PM · Work" */
  detail?: string;
};

export function StatusHeader({ isQuiet, detail }: StatusHeaderProps) {
  const theme = useTheme();
  const statusLabel = isQuiet ? 'Quiet now' : 'Sound on';

  return (
    <View style={styles.container}>
      <View
        accessible
        accessibilityRole="text"
        accessibilityLabel={detail ? `${statusLabel}. ${detail}` : statusLabel}
        style={[
          styles.chip,
          {
            backgroundColor: isQuiet ? theme.accentMuted : theme.surfaceMuted,
            borderColor: isQuiet ? theme.accent : theme.border,
          },
        ]}
      >
        <View
          style={[styles.dot, { backgroundColor: isQuiet ? theme.accent : theme.textSecondary }]}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        />
        <ThemedText
          themeColor={isQuiet ? 'accent' : 'textSecondary'}
          style={styles.chipLabel}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          {statusLabel}
        </ThemedText>
      </View>
      {detail ? (
        <ThemedText
          themeColor="textSecondary"
          style={styles.detail}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          {detail}
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.sm,
    paddingTop: Spacing.xs,
  },
  chip: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderWidth: 1,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: Radius.full,
  },
  chipLabel: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
  },
  detail: {
    fontSize: 15,
    lineHeight: 22,
  },
});
