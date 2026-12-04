import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Alert, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/primary-button';
import {
  DEFAULT_SCHEDULE_FORM,
  ScheduleForm,
  type ScheduleFormValues,
  validateScheduleForm,
} from '@/components/schedule-form';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useSchedules } from '@/hooks/use-schedules';
import { ensureScheduleEnableAllowed } from '@/services/dnd-gate';
import { findOverlappingSchedules, formatOverlapWarning } from '@/services/schedule-overlap';
import { hapticError, hapticSuccess, hapticWarning } from '@/utils/haptics';

function toFormValues(schedule: {
  name: string;
  startMinutes: number;
  endMinutes: number;
  days: number[];
  mode: ScheduleFormValues['mode'];
  enabled: boolean;
}): ScheduleFormValues {
  return {
    name: schedule.name,
    startMinutes: schedule.startMinutes,
    endMinutes: schedule.endMinutes,
    days: [...schedule.days],
    mode: schedule.mode,
    enabled: schedule.enabled,
  };
}

export default function EditScheduleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { schedules, getById, update, remove } = useSchedules();
  const [values, setValues] = useState<ScheduleFormValues>(DEFAULT_SCHEDULE_FORM);
  const [title, setTitle] = useState('Edit schedule');
  const [loading, setLoading] = useState(true);
  const [missing, setMissing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    void (async () => {
      if (!id) {
        if (active) {
          setMissing(true);
          setLoading(false);
        }
        return;
      }
      const next = await getById(id);
      if (!active) {
        return;
      }
      if (!next) {
        setMissing(true);
        setLoading(false);
        return;
      }
      setValues(toFormValues(next));
      setTitle(next.name);
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [getById, id]);

  const warning = useMemo(
    () =>
      formatOverlapWarning(
        findOverlappingSchedules(
          {
            id,
            startMinutes: values.startMinutes,
            endMinutes: values.endMinutes,
            days: values.days,
            enabled: values.enabled,
          },
          schedules
        )
      ),
    [id, schedules, values.days, values.enabled, values.endMinutes, values.startMinutes]
  );

  const handleSave = async () => {
    if (!id) {
      return;
    }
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
      const patched = await update(id, {
        name: values.name.trim(),
        startMinutes: values.startMinutes,
        endMinutes: values.endMinutes,
        days: values.days,
        mode: values.mode,
        enabled: values.enabled,
      });
      if (!patched) {
        hapticError();
        setError('Schedule not found.');
        return;
      }
      hapticSuccess();
      router.back();
    } catch (err) {
      hapticError();
      setError(err instanceof Error ? err.message : 'Could not save schedule.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    if (!id) {
      return;
    }
    hapticWarning();
    Alert.alert('Delete schedule?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            await remove(id);
            hapticSuccess();
            router.back();
          })();
        },
      },
    ]);
  };

  return (
    <>
      <Stack.Screen options={{ title }} />
      <ThemedView style={styles.container}>
        <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.safeArea}>
          {loading ? (
            <ThemedText themeColor="textSecondary">Loading…</ThemedText>
          ) : missing ? (
            <ThemedText themeColor="textSecondary">Schedule not found.</ThemedText>
          ) : (
            <ScheduleForm
              values={values}
              onChange={setValues}
              onRequestEnable={ensureScheduleEnableAllowed}
              error={error}
              warning={warning}
            >
              <PrimaryButton
                label={saving ? 'Saving…' : 'Save changes'}
                disabled={saving}
                accessibilityLabel="Save changes"
                accessibilityHint="Updates this quiet schedule"
                onPress={() => void handleSave()}
              />
              <PrimaryButton
                label="Delete schedule"
                variant="danger"
                accessibilityLabel="Delete schedule"
                accessibilityHint="Removes this quiet schedule permanently"
                onPress={handleDelete}
              />
            </ScheduleForm>
          )}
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
