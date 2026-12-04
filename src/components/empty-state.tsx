import { StyleSheet, View } from 'react-native';

import { PrimaryButton } from '@/components/primary-button';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type EmptyStateProps = {
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  /** When true, fills available height and centers content (Home empty). */
  fill?: boolean;
};

export function EmptyState({
  title,
  message,
  actionLabel,
  onAction,
  fill = false,
}: EmptyStateProps) {
  const theme = useTheme();

  return (
    <View style={[styles.container, fill ? styles.fill : null]}>
      <View
        style={[
          styles.mark,
          {
            backgroundColor: theme.accentMuted,
            borderColor: theme.accent,
          },
        ]}
      >
        <ThemedText type="headline" themeColor="accent">
          Quiet
        </ThemedText>
      </View>
      <ThemedText type="title" style={styles.title}>
        {title}
      </ThemedText>
      <ThemedText themeColor="textSecondary" style={styles.message}>
        {message}
      </ThemedText>
      {actionLabel && onAction ? (
        <PrimaryButton
          label={actionLabel}
          onPress={onAction}
          style={styles.action}
          accessibilityLabel={actionLabel}
          accessibilityHint={title}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.md,
    paddingVertical: Spacing.xl,
  },
  fill: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: Spacing.xxl,
  },
  mark: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  title: {
    maxWidth: 320,
  },
  message: {
    fontSize: 16,
    lineHeight: 24,
    maxWidth: 360,
  },
  action: {
    alignSelf: 'flex-start',
    marginTop: Spacing.sm,
    minWidth: 160,
  },
});
