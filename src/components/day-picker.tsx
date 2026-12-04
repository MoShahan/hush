import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { hapticSelection } from '@/utils/haptics';

export const DAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'] as const;
export const DAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

type DayPickerProps = {
  days: number[];
  onChange: (days: number[]) => void;
};

export function DayPicker({ days, onChange }: DayPickerProps) {
  const theme = useTheme();

  const toggle = (day: number) => {
    hapticSelection();
    if (days.includes(day)) {
      onChange(days.filter((item) => item !== day));
      return;
    }
    onChange([...days, day].sort((a, b) => a - b));
  };

  return (
    <View style={styles.wrap}>
      <ThemedText type="smallBold" themeColor="textSecondary">
        Days
      </ThemedText>
      <View style={styles.row}>
        {DAY_LABELS.map((label, index) => {
          const selected = days.includes(index);
          return (
            <Pressable
              key={`${label}-${index}`}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={DAY_NAMES[index]}
              accessibilityHint={
                selected ? 'Selected. Double tap to remove this day' : 'Double tap to add this day'
              }
              onPress={() => toggle(index)}
              style={({ pressed }) => [
                styles.chip,
                {
                  backgroundColor: selected ? theme.accent : theme.surfaceMuted,
                  borderColor: selected ? theme.accent : theme.border,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <ThemedText
                type="smallBold"
                themeColor={selected ? 'onAccent' : 'textSecondary'}
                style={styles.label}
              >
                {label}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: Spacing.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.xs,
  },
  chip: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  label: {
    textAlign: 'center',
  },
});
