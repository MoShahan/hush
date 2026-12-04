import { DateTimePicker } from '@expo/ui/community/datetime-picker';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { hapticSelection } from '@/utils/haptics';
import { dateToMinutes, formatMinutes, minutesToDate } from '@/utils/time';

type TimeFieldProps = {
  label: string;
  minutes: number;
  onChange: (minutes: number) => void;
};

export function TimeField({ label, minutes, onChange }: TimeFieldProps) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const value = minutesToDate(minutes);

  return (
    <View style={styles.wrap}>
      <ThemedText type="smallBold" themeColor="textSecondary">
        {label}
      </ThemedText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label} ${formatMinutes(minutes)}`}
        accessibilityHint="Opens the time picker"
        accessibilityState={{ expanded: open }}
        onPress={() => {
          hapticSelection();
          setOpen((current) => !current);
        }}
        style={({ pressed }) => [
          styles.field,
          {
            backgroundColor: theme.surface,
            borderColor: open ? theme.accent : theme.border,
            opacity: pressed ? 0.85 : 1,
          },
        ]}
      >
        <ThemedText type="time">{formatMinutes(minutes)}</ThemedText>
      </Pressable>

      {open ? (
        <DateTimePicker
          mode="time"
          value={value}
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          is24Hour
          accentColor={theme.accent}
          onValueChange={(_event, date) => {
            onChange(dateToMinutes(date));
            if (Platform.OS === 'android') {
              setOpen(false);
            }
          }}
          onDismiss={() => setOpen(false)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    gap: Spacing.sm,
  },
  field: {
    minHeight: 64,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
});
