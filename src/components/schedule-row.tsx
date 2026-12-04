import { Pressable, StyleSheet, Switch, View } from 'react-native';

import { DAY_LABELS } from '@/components/day-picker';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { isOvernight } from '@/services/schedule';
import type { QuietSchedule } from '@/types/schedule';
import { hapticLight, hapticSelection } from '@/utils/haptics';
import { formatMinutes } from '@/utils/time';

type ScheduleRowProps = {
  schedule: QuietSchedule;
  onPress?: () => void;
  onToggleEnabled?: (enabled: boolean) => void;
};

export function ScheduleRow({ schedule, onPress, onToggleEnabled }: ScheduleRowProps) {
  const theme = useTheme();
  const overnight = isOvernight(schedule.startMinutes, schedule.endMinutes);
  const rangeLabel =
    schedule.startMinutes === schedule.endMinutes ? 'All day' : overnight ? 'Overnight' : null;
  const timeRange = `${formatMinutes(schedule.startMinutes)} to ${formatMinutes(schedule.endMinutes)}`;
  const editLabel = `Edit ${schedule.name}, ${timeRange}, ${schedule.mode}${
    rangeLabel ? `, ${rangeLabel}` : ''
  }`;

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
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={editLabel}
        accessibilityHint="Opens the edit schedule screen"
        onPress={() => {
          hapticLight();
          onPress?.();
        }}
        style={({ pressed }) => [styles.copy, { opacity: pressed ? 0.85 : 1 }]}
      >
        <ThemedText type="headline">{schedule.name}</ThemedText>
        <ThemedText
          type="time"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          {formatMinutes(schedule.startMinutes)} – {formatMinutes(schedule.endMinutes)}
        </ThemedText>
        <ThemedText
          themeColor="textSecondary"
          style={styles.meta}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          {rangeLabel ? `${rangeLabel} · ${schedule.mode}` : schedule.mode}
        </ThemedText>
        <View
          style={styles.days}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          {DAY_LABELS.map((label, index) => {
            const active = schedule.days.includes(index);
            return (
              <ThemedText
                key={`${label}-${index}`}
                themeColor={active ? 'accent' : 'textSecondary'}
                style={styles.day}
              >
                {label}
              </ThemedText>
            );
          })}
        </View>
      </Pressable>
      {onToggleEnabled ? (
        <Switch
          accessibilityRole="switch"
          accessibilityLabel={`${schedule.name} enabled`}
          accessibilityHint="Turns this quiet schedule on or off"
          accessibilityState={{ checked: schedule.enabled }}
          value={schedule.enabled}
          onValueChange={(enabled) => {
            hapticSelection();
            onToggleEnabled(enabled);
          }}
          trackColor={{ false: theme.border, true: theme.accentMuted }}
          thumbColor={schedule.enabled ? theme.accent : theme.surfaceMuted}
        />
      ) : null}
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
  meta: {
    textTransform: 'capitalize',
  },
  days: {
    flexDirection: 'row',
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
  day: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
    minWidth: 12,
    textAlign: 'center',
  },
});
