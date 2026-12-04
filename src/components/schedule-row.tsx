import { Pressable, StyleSheet, Switch, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { QuietSchedule } from '@/types/schedule';

const DAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'] as const;

function formatMinutes(total: number): string {
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
}

type ScheduleRowProps = {
  schedule: QuietSchedule;
  onPress?: () => void;
  onToggleEnabled?: (enabled: boolean) => void;
};

export function ScheduleRow({ schedule, onPress, onToggleEnabled }: ScheduleRowProps) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <View style={styles.copy}>
        <ThemedText type="headline">{schedule.name}</ThemedText>
        <ThemedText type="time">
          {formatMinutes(schedule.startMinutes)} – {formatMinutes(schedule.endMinutes)}
        </ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.meta}>
          {schedule.mode}
        </ThemedText>
        <View style={styles.days}>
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
      </View>
      {onToggleEnabled ? (
        <Switch
          accessibilityLabel={`Enable ${schedule.name}`}
          value={schedule.enabled}
          onValueChange={onToggleEnabled}
          trackColor={{ false: theme.border, true: theme.accentMuted }}
          thumbColor={schedule.enabled ? theme.accent : theme.surfaceMuted}
        />
      ) : null}
    </Pressable>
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
