import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type StatusHeaderProps = {
  isQuiet: boolean;
  /** e.g. "until 6:00 PM · Work" */
  detail?: string;
  title?: string;
};

export function StatusHeader({ isQuiet, detail, title = 'Hush' }: StatusHeaderProps) {
  const theme = useTheme();
  const statusLabel = isQuiet ? 'Quiet now' : 'Sound on';

  return (
    <View style={styles.container}>
      <ThemedText type="title">{title}</ThemedText>
      <View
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
        />
        <ThemedText themeColor={isQuiet ? 'accent' : 'textSecondary'} style={styles.chipLabel}>
          {statusLabel}
        </ThemedText>
      </View>
      {detail ? (
        <ThemedText themeColor="textSecondary" style={styles.detail}>
          {detail}
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.sm,
  },
  chip: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderWidth: 1,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: Radius.full,
  },
  chipLabel: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
  },
  detail: {
    fontSize: 14,
    lineHeight: 20,
  },
});
