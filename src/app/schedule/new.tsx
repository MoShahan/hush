import { router, Stack } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/primary-button';
import {
  DEFAULT_SCHEDULE_FORM,
  ScheduleForm,
  type ScheduleFormValues,
  validateScheduleForm,
} from '@/components/schedule-form';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useSchedules } from '@/hooks/use-schedules';
import { ensureScheduleEnableAllowed } from '@/services/dnd-gate';
import { findOverlappingSchedules, formatOverlapWarning } from '@/services/schedule-overlap';
import { hapticError, hapticSuccess } from '@/utils/haptics';

export default function NewScheduleScreen() {
  const { schedules, create } = useSchedules();
  const [values, setValues] = useState<ScheduleFormValues>(DEFAULT_SCHEDULE_FORM);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const warning = useMemo(
    () =>
      formatOverlapWarning(
        findOverlappingSchedules(
          {
            startMinutes: values.startMinutes,
            endMinutes: values.endMinutes,
            days: values.days,
            enabled: values.enabled,
          },
          schedules
        )
      ),
    [schedules, values.days, values.enabled, values.endMinutes, values.startMinutes]
  );

  const handleSave = async () => {
    const validationError = validateScheduleForm(values);
    if (validationError) {
      hapticError();
      setError(validationError);
      return;
    }

    if (values.enabled) {
      const allowed = await ensureScheduleEnableAllowed();
      if (!allowed) {
        hapticError();
        setError('Grant Do Not Disturb access before enabling this schedule.');
        return;
      }
    }

    setSaving(true);
    setError(null);
    try {
      await create({
        name: values.name.trim(),
        startMinutes: values.startMinutes,
        endMinutes: values.endMinutes,
        days: values.days,
        mode: values.mode,
        enabled: values.enabled,
      });
      hapticSuccess();
      router.back();
    } catch (err) {
      hapticError();
      setError(err instanceof Error ? err.message : 'Could not save schedule.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: 'Add schedule' }} />
      <ThemedView style={styles.container}>
        <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.safeArea}>
          <ScheduleForm
            values={values}
            onChange={setValues}
            onRequestEnable={ensureScheduleEnableAllowed}
            error={error}
            warning={warning}
          >
            <PrimaryButton
              label={saving ? 'Saving…' : 'Save schedule'}
              disabled={saving}
              accessibilityLabel="Save schedule"
              accessibilityHint="Creates this quiet schedule"
              onPress={() => void handleSave()}
            />
          </ScheduleForm>
        </SafeAreaView>
      </ThemedView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
  },
});
