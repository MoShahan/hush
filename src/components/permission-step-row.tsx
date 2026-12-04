import { StyleSheet, View } from 'react-native';

import { PrimaryButton } from '@/components/primary-button';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type PermissionStepRowProps = {
  title: string;
  description: string;
  required?: boolean;
  actionLabel: string;
  onAction: () => void;
  busy?: boolean;
  note?: string | null;
};

export function PermissionStepRow({
  title,
  description,
  required = false,
  actionLabel,
  onAction,
  busy = false,
  note,
}: PermissionStepRowProps) {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.row,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
        },
      ]}
    >
      <View style={styles.copy}>
        <View style={styles.titleRow}>
          <ThemedText type="headline">{title}</ThemedText>
          {required ? (
            <ThemedText type="smallBold" themeColor="accent">
              Required
            </ThemedText>
          ) : (
            <ThemedText type="smallBold" themeColor="textSecondary">
              Recommended
            </ThemedText>
          )}
        </View>
        <ThemedText themeColor="textSecondary" style={styles.caption}>
          {description}
        </ThemedText>
        {note ? (
          <ThemedText themeColor="accent" style={styles.note}>
            {note}
          </ThemedText>
        ) : null}
      </View>
      <PrimaryButton
        label={busy ? 'Opening…' : actionLabel}
        variant="ghost"
        disabled={busy}
        onPress={onAction}
        accessibilityLabel={`${actionLabel} for ${title}`}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: Spacing.md,
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing.lg,
  },
  copy: {
    gap: Spacing.xs,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  caption: {
    fontSize: 14,
    lineHeight: 20,
  },
  note: {
    fontSize: 13,
    lineHeight: 18,
    marginTop: Spacing.xs,
  },
});
