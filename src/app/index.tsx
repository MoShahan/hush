import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/empty-state';
import { PrimaryButton } from '@/components/primary-button';
import { ScheduleRow } from '@/components/schedule-row';
import { StatusHeader } from '@/components/status-header';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useSchedules } from '@/hooks/use-schedules';

export default function HomeScreen() {
  const { schedules, loading, refresh, update } = useSchedules();

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh])
  );

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.safeArea}>
        <StatusHeader isQuiet={false} detail="No active quiet window" />

        {loading ? (
          <ThemedText themeColor="textSecondary">Loading…</ThemedText>
        ) : schedules.length === 0 ? (
          <EmptyState
            title="No schedules yet"
            message="Add a quiet window for work, class, or sleep."
            actionLabel="Add schedule"
            onAction={() => router.push('/schedule/new')}
          />
        ) : (
          <FlatList
            data={schedules}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => (
              <ScheduleRow
                schedule={item}
                onPress={() => router.push(`/schedule/${item.id}`)}
                onToggleEnabled={(enabled) => {
                  void update(item.id, { enabled });
                }}
              />
            )}
          />
        )}

        {schedules.length > 0 ? (
          <PrimaryButton label="Add schedule" onPress={() => router.push('/schedule/new')} />
        ) : null}
      </SafeAreaView>
    </ThemedView>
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
    gap: Spacing.md,
  },
  list: {
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
    flexGrow: 1,
  },
});
