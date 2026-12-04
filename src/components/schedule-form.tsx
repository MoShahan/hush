import { ScrollView, StyleSheet, Switch, TextInput, View } from 'react-native';

import { DayPicker } from '@/components/day-picker';
import { ModeSegment } from '@/components/mode-segment';
import { ThemedText } from '@/components/themed-text';
import { TimeField } from '@/components/time-field';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { isOvernight } from '@/services/schedule';
import type { QuietMode } from '@/types/schedule';
import { hapticSelection } from '@/utils/haptics';
import { overnightRangeHint } from '@/utils/time';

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
  /** Called before enabling; return false to keep the schedule disabled. */
  onRequestEnable?: () => boolean | Promise<boolean>;
  error?: string | null;
  warning?: string | null;
  children?: ReactNode;
};

export function ScheduleForm({
  values,
  onChange,
  onRequestEnable,
  error,
  warning,
  children,
}: ScheduleFormProps) {
  const theme = useTheme();
  const overnight = overnightRangeHint(values.startMinutes, values.endMinutes);
  const endLabel = isOvernight(values.startMinutes, values.endMinutes)
    ? values.startMinutes === values.endMinutes
      ? 'End (all day)'
      : 'End (next day)'
    : 'End';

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

      <View style={styles.timesBlock}>
        <View style={styles.times}>
          <TimeField
            label="Start"
            minutes={values.startMinutes}
            onChange={(startMinutes) => patch({ startMinutes })}
          />
          <TimeField
            label={endLabel}
            minutes={values.endMinutes}
            onChange={(endMinutes) => patch({ endMinutes })}
          />
        </View>
        {overnight ? (
          <ThemedText themeColor="accent" style={styles.hint}>
            {overnight}
          </ThemedText>
        ) : null}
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
          accessibilityRole="switch"
          accessibilityLabel="Schedule enabled"
          accessibilityHint="Turn off to keep this schedule without muting"
          accessibilityState={{ checked: values.enabled }}
          value={values.enabled}
          onValueChange={(enabled) => {
            void (async () => {
              if (enabled && onRequestEnable) {
                const allowed = await onRequestEnable();
                if (!allowed) {
                  return;
                }
              }
              hapticSelection();
              patch({ enabled });
            })();
          }}
          trackColor={{ false: theme.border, true: theme.accentMuted }}
          thumbColor={values.enabled ? theme.accent : theme.surfaceMuted}
        />
      </View>

      {warning ? (
        <View
          style={[
            styles.banner,
            {
              backgroundColor: theme.accentMuted,
              borderColor: theme.accent,
            },
          ]}
        >
          <ThemedText themeColor="accent" style={styles.hint}>
            {warning}
          </ThemedText>
        </View>
      ) : null}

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
  timesBlock: {
    gap: Spacing.sm,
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
  hint: {
    fontSize: 14,
    lineHeight: 20,
  },
  banner: {
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing.lg,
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
