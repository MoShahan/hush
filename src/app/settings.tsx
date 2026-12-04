import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppearanceControl } from '@/components/appearance-control';
import { PrimaryButton } from '@/components/primary-button';
import {
  SettingsPermissionRow,
  type PermissionRowStatus,
} from '@/components/settings-permission-row';
import { SettingsToggleRow } from '@/components/settings-toggle-row';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing, type ThemePreference } from '@/constants/theme';
import { useDndAccess } from '@/hooks/use-dnd-access';
import { useSettings } from '@/hooks/use-settings';
import { useThemeContext } from '@/providers/theme-provider';
import {
  getExactAlarmPermissionGranted,
  getNotificationPermissionGranted,
  isAndroidPermissionsPlatform,
  openBatteryOptimizationSettings,
  openDndAccessSettings,
  requestExactAlarmPermission,
  requestNotificationPermission,
  type PermissionActionResult,
} from '@/services/permissions';
import { syncQuietAlarms } from '@/services/quiet-alarms';
import { endQuietMode } from '@/services/quiet-session';
import { clearAllSchedules } from '@/stores/schedules-store';
import { hapticSuccess, hapticWarning } from '@/utils/haptics';

type BusyKey = 'dnd' | 'exact' | 'battery' | 'notifications' | 'reset' | null;

function resultNote(result: PermissionActionResult): string | null {
  if (result === 'granted') {
    return 'Allowed.';
  }
  if (result === 'opened') {
    return 'Opened system settings - allow access, then return here.';
  }
  if (result === 'unsupported') {
    return 'This step is for Android.';
  }
  if (result === 'error') {
    return 'Could not open settings.';
  }
  return null;
}

export default function SettingsScreen() {
  const { settings, loading, update } = useSettings();
  const { setPreference } = useThemeContext();
  const {
    loading: dndLoading,
    granted: dndGranted,
    unavailable: dndUnavailable,
    refresh: refreshDnd,
  } = useDndAccess();

  const android = isAndroidPermissionsPlatform();
  const [exactGranted, setExactGranted] = useState<boolean | null>(null);
  const [notificationGranted, setNotificationGranted] = useState<boolean | null>(null);
  const [busyKey, setBusyKey] = useState<BusyKey>(null);
  const [notes, setNotes] = useState<Partial<Record<Exclude<BusyKey, null>, string | null>>>({});

  const refreshExact = useCallback(async () => {
    if (!android) {
      setExactGranted(false);
      return;
    }
    try {
      setExactGranted(await getExactAlarmPermissionGranted());
    } catch {
      setExactGranted(false);
    }
  }, [android]);

  const refreshNotificationPermission = useCallback(async () => {
    try {
      setNotificationGranted(await getNotificationPermissionGranted());
    } catch {
      setNotificationGranted(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void refreshDnd();
      void refreshExact();
      void refreshNotificationPermission();
    }, [refreshDnd, refreshExact, refreshNotificationPermission])
  );

  const patch = useCallback(
    (partial: Parameters<typeof update>[0]) => {
      void update(partial);
    },
    [update]
  );

  const handleAppearanceChange = useCallback(
    (theme: ThemePreference) => {
      setPreference(theme);
      patch({ theme });
    },
    [patch, setPreference]
  );

  const runPermissionAction = useCallback(
    async (
      key: Exclude<BusyKey, null | 'reset'>,
      action: () => Promise<PermissionActionResult>
    ) => {
      setBusyKey(key);
      setNotes((current) => ({ ...current, [key]: null }));
      try {
        const result = await action();
        setNotes((current) => ({ ...current, [key]: resultNote(result) }));
        if (key === 'dnd') {
          await refreshDnd();
        } else if (key === 'exact') {
          await refreshExact();
        } else if (key === 'notifications') {
          await refreshNotificationPermission();
        }
      } finally {
        setBusyKey(null);
      }
    },
    [refreshDnd, refreshExact, refreshNotificationPermission]
  );

  const dndStatus: PermissionRowStatus = !android
    ? 'unsupported'
    : dndLoading
      ? 'unknown'
      : dndUnavailable
        ? 'needed'
        : dndGranted
          ? 'granted'
          : 'needed';

  const exactStatus: PermissionRowStatus = !android
    ? 'unsupported'
    : exactGranted == null
      ? 'unknown'
      : exactGranted
        ? 'granted'
        : 'needed';

  const batteryStatus: PermissionRowStatus = android ? 'unknown' : 'unsupported';

  const notificationStatus: PermissionRowStatus =
    notificationGranted == null ? 'unknown' : notificationGranted ? 'granted' : 'needed';

  const handleResetSchedules = () => {
    hapticWarning();
    Alert.alert(
      'Reset all schedules?',
      'This deletes every quiet schedule on this device. It cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            void (async () => {
              setBusyKey('reset');
              try {
                await clearAllSchedules();
                try {
                  await endQuietMode({ notify: false });
                } catch {
                  // Best-effort if no active quiet session / module missing.
                }
                try {
                  await syncQuietAlarms();
                } catch {
                  // Alarms sync is best-effort outside a native build.
                }
                hapticSuccess();
                setNotes((current) => ({
                  ...current,
                  reset: 'All schedules removed.',
                }));
              } finally {
                setBusyKey(null);
              }
            })();
          },
        },
      ]
    );
  };

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={styles.content}
          contentInsetAdjustmentBehavior="automatic"
        >
          <View style={styles.section}>
            <ThemedText type="smallBold" themeColor="textSecondary" style={styles.sectionLabel}>
              Permissions
            </ThemedText>

            <SettingsPermissionRow
              title="Do Not Disturb access"
              description="Required so Hush can switch Silent or Vibrate during a quiet window."
              status={dndStatus}
              actionLabel={dndGranted ? 'Open settings' : 'Allow access'}
              busy={busyKey === 'dnd'}
              note={notes.dnd}
              onAction={() => {
                void runPermissionAction('dnd', openDndAccessSettings);
              }}
            />

            <SettingsPermissionRow
              title="Exact alarms"
              description="So quiet start and end fire on time, not roughly later."
              status={exactStatus}
              actionLabel={exactGranted ? 'Open settings' : 'Allow exact alarms'}
              busy={busyKey === 'exact'}
              note={notes.exact}
              onAction={() => {
                void runPermissionAction('exact', requestExactAlarmPermission);
              }}
            />

            <SettingsPermissionRow
              title="Battery unrestricted"
              description="Set Hush to Unrestricted / No restrictions so quiet windows still fire on time."
              status={batteryStatus}
              actionLabel="Open battery settings"
              busy={busyKey === 'battery'}
              note={notes.battery}
              onAction={() => {
                void runPermissionAction('battery', openBatteryOptimizationSettings);
              }}
            />
            <ThemedText themeColor="textSecondary" style={styles.helper}>
              Some phones (Samsung, Xiaomi, Oppo, Vivo, Huawei, and others) also use Autostart, app
              sleep, or force-stop that can block alarms even after battery is unrestricted. In
              those OEM menus, allow Hush to run in the background and avoid force-stopping the app
              if you want schedules to keep working.
            </ThemedText>

            <SettingsPermissionRow
              title="Notifications"
              description="Optional alerts when quiet starts or ends."
              status={notificationStatus}
              actionLabel={notificationGranted ? 'Manage' : 'Allow notifications'}
              busy={busyKey === 'notifications'}
              note={notes.notifications}
              onAction={() => {
                void runPermissionAction('notifications', requestNotificationPermission);
              }}
            />
          </View>

          <View style={styles.section}>
            <ThemedText type="smallBold" themeColor="textSecondary" style={styles.sectionLabel}>
              Quiet behavior
            </ThemedText>
            {loading ? (
              <ThemedText themeColor="textSecondary">Loading…</ThemedText>
            ) : (
              <>
                <SettingsToggleRow
                  title="Restore previous sound"
                  description="When a quiet window ends, put the ringer back how it was."
                  value={settings.restorePreviousMode}
                  onChange={(restorePreviousMode) => patch({ restorePreviousMode })}
                  accessibilityLabel="Restore previous sound mode"
                  accessibilityHint="When a quiet window ends, put the ringer back how it was"
                />
                <SettingsToggleRow
                  title="Notify on quiet change"
                  description="Local notification when quiet starts or ends."
                  value={settings.notifyOnQuietChange}
                  onChange={(notifyOnQuietChange) => patch({ notifyOnQuietChange })}
                  accessibilityLabel="Notify when quiet starts or ends"
                  accessibilityHint="Shows a local notification when quiet starts or ends"
                />
              </>
            )}
          </View>

          <View style={styles.section}>
            <ThemedText type="smallBold" themeColor="textSecondary" style={styles.sectionLabel}>
              Display
            </ThemedText>
            {loading ? null : (
              <AppearanceControl value={settings.theme} onChange={handleAppearanceChange} />
            )}
          </View>

          <View style={styles.section}>
            <ThemedText type="smallBold" themeColor="textSecondary" style={styles.sectionLabel}>
              Data
            </ThemedText>
            <PrimaryButton
              label={busyKey === 'reset' ? 'Resetting…' : 'Reset all schedules'}
              variant="danger"
              disabled={busyKey === 'reset'}
              accessibilityLabel="Reset all schedules"
              accessibilityHint="Deletes every quiet schedule on this device"
              onPress={handleResetSchedules}
            />
            {notes.reset ? (
              <ThemedText themeColor="textSecondary" style={styles.helper}>
                {notes.reset}
              </ThemedText>
            ) : null}
          </View>

          <View style={styles.section}>
            <ThemedText type="smallBold" themeColor="textSecondary" style={styles.sectionLabel}>
              About
            </ThemedText>
            <ThemedText type="headline">Hush</ThemedText>
            <ThemedText themeColor="textSecondary" style={styles.privacy}>
              Scheduled quiet for your phone. All schedule data stays on this device. Hush does not
              use accounts, cloud sync, or analytics in v1.
            </ThemedText>
          </View>
        </ScrollView>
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
  },
  content: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xxl,
    gap: Spacing.xl,
  },
  section: {
    gap: Spacing.sm,
  },
  sectionLabel: {
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: Spacing.xs,
  },
  privacy: {
    fontSize: 15,
    lineHeight: 22,
  },
  helper: {
    fontSize: 14,
    lineHeight: 20,
  },
});
