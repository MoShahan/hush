import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useMemo } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/empty-state';
import { Fab } from '@/components/fab';
import { GlobalPauseRow } from '@/components/global-pause-row';
import { ScheduleRow } from '@/components/schedule-row';
import { StatusHeader } from '@/components/status-header';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useSchedules } from '@/hooks/use-schedules';
import { useSettings } from '@/hooks/use-settings';
import { getHomeQuietStatus } from '@/services/home-status';

export default function HomeScreen() {
  const { schedules, loading, refresh, update } = useSchedules();
  const {
    settings,
    loading: settingsLoading,
    refresh: refreshSettings,
    update: updateSettings,
  } = useSettings();

  useFocusEffect(
    useCallback(() => {
      void refresh();
      void refreshSettings();
    }, [refresh, refreshSettings])
  );

  useEffect(() => {
    if (!settingsLoading && !settings.onboardingCompleted) {
      router.replace('/onboarding');
    }
  }, [settings.onboardingCompleted, settingsLoading]);

  const status = useMemo(
    () => getHomeQuietStatus(schedules, settings.globalEnabled),
    [schedules, settings.globalEnabled]
  );

  const showList = !loading && schedules.length > 0;
  const awaitingOnboarding = settingsLoading || !settings.onboardingCompleted;

  if (awaitingOnboarding) {
    return (
      <ThemedView style={styles.container}>
        <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.safeArea}>
          <ThemedText themeColor="textSecondary">Loading…</ThemedText>
        </SafeAreaView>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.safeArea}>
        <StatusHeader isQuiet={status.isQuiet} detail={status.detail} />

        {!settingsLoading ? (
          <GlobalPauseRow
            enabled={settings.globalEnabled}
            onChange={(enabled) => {
              void updateSettings({ globalEnabled: enabled });
            }}
          />
        ) : null}

        {loading ? (
          <ThemedText themeColor="textSecondary">Loading…</ThemedText>
        ) : schedules.length === 0 ? (
          <EmptyState
            fill
            title="No schedules yet"
            message="Add a quiet window for work, class, or sleep. Hush will mute your phone so you don't have to remember."
            actionLabel="Add schedule"
            onAction={() => router.push('/schedule/new')}
          />
        ) : (
          <View style={styles.listWrap}>
            <ThemedText type="headline" style={styles.listTitle}>
              Schedules
            </ThemedText>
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
          </View>
        )}

        {showList ? (
          <Fab accessibilityLabel="Add schedule" onPress={() => router.push('/schedule/new')} />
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
  listWrap: {
    flex: 1,
    gap: Spacing.sm,
  },
  listTitle: {
    marginTop: Spacing.sm,
  },
  list: {
    gap: Spacing.md,
    paddingVertical: Spacing.sm,
    paddingBottom: Spacing.xxxl + Spacing.xl,
    flexGrow: 1,
  },
});
