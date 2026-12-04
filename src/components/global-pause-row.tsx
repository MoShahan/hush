import { StyleSheet, Switch, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { hapticSelection } from '@/utils/haptics';

type GlobalPauseRowProps = {
  /** When true, schedules may mute the phone. */
  enabled: boolean;
  onChange: (enabled: boolean) => void;
};

export function GlobalPauseRow({ enabled, onChange }: GlobalPauseRowProps) {
  const theme = useTheme();
  const paused = !enabled;

  return (
    <View
      style={[
        styles.row,
        {
          backgroundColor: theme.surface,
          borderColor: paused ? theme.danger : theme.border,
        },
      ]}
    >
      <View
        style={styles.copy}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <ThemedText type="headline">{paused ? 'Schedules paused' : 'Schedules active'}</ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.caption}>
          {paused
            ? "Your phone won't auto-mute until you turn this back on."
            : 'Quiet windows will silence or vibrate on schedule.'}
        </ThemedText>
      </View>
      <Switch
        accessibilityRole="switch"
        accessibilityLabel="Schedules active"
        accessibilityHint="When off, all quiet schedules are paused"
        accessibilityState={{ checked: enabled }}
        value={enabled}
        onValueChange={(next) => {
          hapticSelection();
          onChange(next);
        }}
        trackColor={{ false: theme.border, true: theme.accentMuted }}
        thumbColor={enabled ? theme.accent : theme.surfaceMuted}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing.lg,
  },
  copy: {
    flex: 1,
    gap: Spacing.xs,
  },
  caption: {
    fontSize: 14,
    lineHeight: 20,
  },
});
