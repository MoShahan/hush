import { router, Stack } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useSchedules } from '@/hooks/use-schedules';
import { useTheme } from '@/hooks/use-theme';

export default function NewScheduleScreen() {
  const theme = useTheme();
  const { create } = useSchedules();

  const handleSavePlaceholder = async () => {
    // Full form lands in Phase 2 — seed a weekday work schedule for wiring.
    await create({
      name: 'Work',
      startMinutes: 9 * 60,
      endMinutes: 17 * 60,
      days: [1, 2, 3, 4, 5],
      mode: 'silent',
      enabled: true,
    });
    router.back();
  };

  return (
    <>
      <Stack.Screen options={{ title: 'Add schedule' }} />
      <ThemedView style={styles.container}>
        <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.safeArea}>
          <ThemedText themeColor="textSecondary" style={styles.body}>
            Schedule form (name, times, days, mode) will go here. For now, tap save to add a sample
            Mon–Fri 9–5 silent schedule.
          </ThemedText>
          <Pressable
            accessibilityRole="button"
            onPress={() => void handleSavePlaceholder()}
            style={[styles.button, { backgroundColor: theme.accent }]}
          >
            <ThemedText type="default" themeColor="onAccent">
              Save sample schedule
            </ThemedText>
          </Pressable>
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
