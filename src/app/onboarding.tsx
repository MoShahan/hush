import { router, Stack } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandLogo } from '@/components/brand-logo';
import { PermissionStepRow } from '@/components/permission-step-row';
import { PrimaryButton } from '@/components/primary-button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useSettings } from '@/hooks/use-settings';
import {
  isAndroidPermissionsPlatform,
  openBatteryOptimizationSettings,
  openDndAccessSettings,
  requestExactAlarmPermission,
  requestNotificationPermission,
  type PermissionActionResult,
} from '@/services/permissions';

function resultNote(result: PermissionActionResult, onAndroid: boolean): string | null {
  if (result === 'granted') {
    return 'Allowed.';
  }
  if (result === 'opened') {
    return 'Opened system settings — allow access, then return here.';
  }
  if (result === 'unsupported') {
    return onAndroid
      ? 'Not available on this device.'
      : 'This step is for Android. Continue and grant it later on your phone.';
  }
  if (result === 'error') {
    return 'Could not open settings. You can grant this later from Settings.';
  }
  return null;
}

export default function OnboardingScreen() {
  const { update } = useSettings();
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string | null>>({});
  const android = isAndroidPermissionsPlatform();

  const finish = useCallback(
    async (goToNewSchedule = false) => {
      await update({ onboardingCompleted: true });
      if (goToNewSchedule) {
        router.replace('/schedule/new');
        return;
      }
      router.replace('/');
    },
    [update]
  );

  const runAction = useCallback(
    async (key: string, action: () => Promise<PermissionActionResult>) => {
      setBusyKey(key);
      try {
        const result = await action();
        setNotes((current) => ({
          ...current,
          [key]: resultNote(result, android),
        }));
      } finally {
        setBusyKey(null);
      }
    },
    [android]
  );

  return (
    <>
      <Stack.Screen options={{ headerShown: false, gestureEnabled: false }} />
      <ThemedView style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <ScrollView
            contentContainerStyle={styles.content}
            contentInsetAdjustmentBehavior="automatic"
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.hero}>
              <BrandLogo size={64} />
              <ThemedText type="title">Welcome to Hush</ThemedText>
              <ThemedText themeColor="textSecondary" style={styles.subtitle}>
                Quiet windows only work if Android lets Hush change sound mode and wake on time.
                Grant these once - you can change them later in Settings.
              </ThemedText>
            </View>

            <PermissionStepRow
              title="Do Not Disturb access"
              description="Required to switch Silent or Vibrate during a quiet window."
              required
              actionLabel={android ? 'Open DND access' : 'Android only'}
              busy={busyKey === 'dnd'}
              note={notes.dnd}
              onAction={() => void runAction('dnd', openDndAccessSettings)}
            />

            <PermissionStepRow
              title="Exact alarms"
              description="So quiet start and end fire on time, not roughly later."
              required
              actionLabel={android ? 'Allow exact alarms' : 'Android only'}
              busy={busyKey === 'exact'}
              note={notes.exact}
              onAction={() => void runAction('exact', requestExactAlarmPermission)}
            />

            <PermissionStepRow
              title="Notifications"
              description="Optional alerts when quiet starts or ends. You can turn these off in Settings."
              actionLabel="Allow notifications"
              busy={busyKey === 'notifications'}
              note={notes.notifications}
              onAction={() => void runAction('notifications', requestNotificationPermission)}
            />

            <PermissionStepRow
              title="Battery unrestricted"
              description="Stops some phones from delaying or killing scheduled quiet changes."
              actionLabel={android ? 'Open battery settings' : 'Android only'}
              busy={busyKey === 'battery'}
              note={notes.battery}
              onAction={() => void runAction('battery', openBatteryOptimizationSettings)}
            />

            <View style={styles.actions}>
              <PrimaryButton
                label="Continue to Hush"
                accessibilityLabel="Continue to Hush"
                accessibilityHint="Finishes onboarding and opens Home"
                onPress={() => void finish(false)}
              />
              <PrimaryButton
                label="Add first schedule"
                variant="ghost"
                accessibilityLabel="Add first schedule"
                accessibilityHint="Finishes onboarding and opens the add schedule screen"
                onPress={() => void finish(true)}
              />
            </View>
          </ScrollView>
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
  },
  content: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.xxl,
    gap: Spacing.md,
  },
  hero: {
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
    maxWidth: 420,
  },
  actions: {
    gap: Spacing.sm,
    marginTop: Spacing.xl,
  },
});
