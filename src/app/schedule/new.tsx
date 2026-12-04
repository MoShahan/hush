import { router, Stack } from 'expo-router';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/primary-button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useSchedules } from '@/hooks/use-schedules';

export default function NewScheduleScreen() {
  const { create } = useSchedules();

  const handleSavePlaceholder = async () => {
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
          <PrimaryButton
            label="Save sample schedule"
            onPress={() => void handleSavePlaceholder()}
          />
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
});
