import { Link, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { FlatList, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Radius, Spacing } from '@/constants/theme';
import { useSchedules } from '@/hooks/use-schedules';
import { useTheme } from '@/hooks/use-theme';

function formatMinutes(total: number): string {
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
}

export default function HomeScreen() {
  const theme = useTheme();
  const { schedules, loading, refresh } = useSchedules();

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh])
  );

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.safeArea}>
        <ThemedText type="title">Hush</ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.subtitle}>
          Quiet schedules
        </ThemedText>

        {loading ? (
          <ThemedText themeColor="textSecondary">Loading…</ThemedText>
        ) : schedules.length === 0 ? (
          <ThemedText themeColor="textSecondary" style={styles.empty}>
            No schedules yet. Add one to get started.
          </ThemedText>
        ) : (
          <FlatList
            data={schedules}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => (
              <Link href={`/schedule/${item.id}`} asChild>
                <Pressable
                  style={[
                    styles.row,
                    { backgroundColor: theme.surface, borderColor: theme.border },
                  ]}
                >
                  <ThemedText type="headline">{item.name}</ThemedText>
                  <ThemedText themeColor="textSecondary">
                    {formatMinutes(item.startMinutes)} – {formatMinutes(item.endMinutes)} ·{' '}
                    {item.mode}
                    {item.enabled ? '' : ' · off'}
                  </ThemedText>
                </Pressable>
              </Link>
            )}
          />
        )}

        <Link href="/schedule/new" asChild>
          <Pressable
            accessibilityRole="button"
            style={[styles.addButton, { backgroundColor: theme.accent }]}
          >
            <ThemedText type="default" themeColor="onAccent">
              Add schedule
            </ThemedText>
          </Pressable>
        </Link>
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
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
  },
  empty: {
    marginTop: Spacing.sm,
  },
  list: {
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
  },
  row: {
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing.lg,
    gap: Spacing.xs,
  },
  addButton: {
    marginTop: 'auto',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
  },
});
