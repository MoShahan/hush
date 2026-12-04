import { StyleSheet, View } from 'react-native';

import { PrimaryButton } from '@/components/primary-button';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type PermissionRowStatus = 'granted' | 'needed' | 'unknown' | 'unsupported';

type SettingsPermissionRowProps = {
  title: string;
  description: string;
  status: PermissionRowStatus;
  actionLabel: string;
  onAction: () => void;
  busy?: boolean;
  note?: string | null;
};

function statusLabel(status: PermissionRowStatus): string {
  switch (status) {
    case 'granted':
      return 'Granted';
    case 'needed':
      return 'Needs access';
    case 'unsupported':
      return 'Android only';
    default:
      return 'Check settings';
  }
}

/** Settings row with permission status + deep-link / request action. */
export function SettingsPermissionRow({
  title,
  description,
  status,
  actionLabel,
  onAction,
  busy = false,
  note,
}: SettingsPermissionRowProps) {
  const theme = useTheme();
  const statusColor = status === 'granted' ? theme.accent : theme.textSecondary;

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
          <ThemedText type="headline" style={styles.title}>
            {title}
          </ThemedText>
          <ThemedText type="smallBold" style={{ color: statusColor }}>
            {statusLabel(status)}
          </ThemedText>
        </View>
        <ThemedText themeColor="textSecondary" style={styles.caption}>
          {description}
        </ThemedText>
        {note ? (
          <ThemedText themeColor="textSecondary" style={styles.note}>
            {note}
          </ThemedText>
        ) : null}
      </View>
      <PrimaryButton
        label={busy ? 'Opening…' : actionLabel}
        variant="ghost"
        disabled={busy || status === 'unsupported'}
        onPress={onAction}
        accessibilityLabel={`${actionLabel} for ${title}`}
        accessibilityHint={description}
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
  title: {
    flex: 1,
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
