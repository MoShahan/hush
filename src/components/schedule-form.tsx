import { ScrollView, StyleSheet, Switch, TextInput, View } from 'react-native';

import { DayPicker } from '@/components/day-picker';
import { ModeSegment } from '@/components/mode-segment';
import { ThemedText } from '@/components/themed-text';
import { TimeField } from '@/components/time-field';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { QuietMode } from '@/types/schedule';

import type { ReactNode } from 'react';

export type ScheduleFormValues = {
  name: string;
  startMinutes: number;
  endMinutes: number;
  days: number[];
  mode: QuietMode;
  enabled: boolean;
};

export const DEFAULT_SCHEDULE_FORM: ScheduleFormValues = {
  name: '',
  startMinutes: 9 * 60,
  endMinutes: 17 * 60,
  days: [1, 2, 3, 4, 5],
  mode: 'silent',
  enabled: true,
};

export function validateScheduleForm(values: ScheduleFormValues): string | null {
  if (!values.name.trim()) {
    return 'Give this schedule a name.';
  }
  if (values.days.length === 0) {
    return 'Pick at least one day.';
  }
  return null;
}

type ScheduleFormProps = {
  values: ScheduleFormValues;
  onChange: (values: ScheduleFormValues) => void;
  error?: string | null;
  children?: ReactNode;
};

export function ScheduleForm({ values, onChange, error, children }: ScheduleFormProps) {
  const theme = useTheme();

  const patch = (partial: Partial<ScheduleFormValues>) => {
    onChange({ ...values, ...partial });
  };

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      contentInsetAdjustmentBehavior="automatic"
    >
      <View style={styles.field}>
        <ThemedText type="smallBold" themeColor="textSecondary">
          Name
        </ThemedText>
        <TextInput
          value={values.name}
          onChangeText={(name) => patch({ name })}
          placeholder="Work, Class, Sleep…"
          placeholderTextColor={theme.textSecondary}
          autoCapitalize="sentences"
          autoCorrect
          accessibilityLabel="Schedule name"
          style={[
            styles.input,
            {
              color: theme.text,
              backgroundColor: theme.surface,
              borderColor: theme.border,
            },
          ]}
        />
      </View>

      <View style={styles.times}>
        <TimeField
          label="Start"
          minutes={values.startMinutes}
          onChange={(startMinutes) => patch({ startMinutes })}
        />
        <TimeField
          label="End"
          minutes={values.endMinutes}
          onChange={(endMinutes) => patch({ endMinutes })}
        />
      </View>

      <DayPicker days={values.days} onChange={(days) => patch({ days })} />

      <ModeSegment mode={values.mode} onChange={(mode) => patch({ mode })} />

      <View
        style={[
          styles.enabledRow,
          {
            backgroundColor: theme.surface,
            borderColor: theme.border,
          },
        ]}
      >
        <View style={styles.enabledCopy}>
          <ThemedText type="headline">Enabled</ThemedText>
          <ThemedText themeColor="textSecondary" style={styles.caption}>
            Turn off to keep this schedule without muting.
          </ThemedText>
        </View>
        <Switch
          accessibilityLabel="Enable schedule"
          value={values.enabled}
          onValueChange={(enabled) => patch({ enabled })}
          trackColor={{ false: theme.border, true: theme.accentMuted }}
          thumbColor={values.enabled ? theme.accent : theme.surfaceMuted}
        />
      </View>

      {error ? (
        <ThemedText themeColor="danger" style={styles.error}>
          {error}
        </ThemedText>
      ) : null}

      {children ? <View style={styles.actions}>{children}</View> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.xl,
    paddingBottom: Spacing.xxl,
  },
  field: {
    gap: Spacing.sm,
  },
  input: {
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '500',
  },
  times: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  enabledRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing.lg,
  },
  enabledCopy: {
    flex: 1,
    gap: Spacing.xs,
  },
  caption: {
    fontSize: 14,
    lineHeight: 20,
  },
  error: {
    fontSize: 14,
    lineHeight: 20,
  },
  actions: {
    gap: Spacing.md,
    marginTop: Spacing.sm,
  },
});
