import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useSchedules } from '@/hooks/use-schedules';
import { useTheme } from '@/hooks/use-theme';
import type { QuietSchedule } from '@/types/schedule';

export default function EditScheduleScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getById, remove } = useSchedules();
  const [schedule, setSchedule] = useState<QuietSchedule | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void (async () => {
      if (!id) {
        setLoading(false);
        return;
      }
      const next = await getById(id);
      if (active) {
        setSchedule(next);
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [getById, id]);

  const handleDelete = async () => {
    if (!id) {
      return;
    }
    await remove(id);
    router.back();
  };

  return (
    <>
      <Stack.Screen options={{ title: schedule?.name ?? 'Edit schedule' }} />
      <ThemedView style={styles.container}>
        <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.safeArea}>
          {loading ? (
            <ThemedText themeColor="textSecondary">Loading…</ThemedText>
          ) : schedule ? (
            <>
              <ThemedText type="headline">{schedule.name}</ThemedText>
              <ThemedText themeColor="textSecondary" style={styles.body}>
                Edit form will go here. Mode: {schedule.mode}. Enabled:{' '}
                {schedule.enabled ? 'yes' : 'no'}.
              </ThemedText>
              <Pressable
                accessibilityRole="button"
                onPress={() => void handleDelete()}
                style={[styles.button, { backgroundColor: theme.danger }]}
              >
                <ThemedText type="default" themeColor="onAccent">
                  Delete schedule
                </ThemedText>
              </Pressable>
            </>
          ) : (
            <ThemedText themeColor="textSecondary">Schedule not found.</ThemedText>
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
    gap: Spacing.lg,
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
  },
  button: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: 8,
  },
});
