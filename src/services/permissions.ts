/**
 * Android permission helpers for Hush Settings / onboarding.
 * Covers notification channel + permission, DND deep links, exact alarms, and battery settings.
 */

import Constants from 'expo-constants';
import * as IntentLauncher from 'expo-intent-launcher';
import * as Linking from 'expo-linking';
import {
  AndroidImportance,
  getExactAlarmPermissionsAsync,
  getPermissionsAsync,
  requestExactAlarmPermissionsAsync,
  requestPermissionsAsync,
  setNotificationChannelAsync,
} from 'expo-notifications';
import { Platform } from 'react-native';

/** Outcome of a permission request or settings deep-link attempt. */
export type PermissionActionResult = 'granted' | 'opened' | 'unsupported' | 'error';

function androidPackageName(): string | undefined {
  return Constants.expoConfig?.android?.package ?? undefined;
}

/** Ensure the quiet-status channel exists before prompting on Android 13+. */
export async function ensureQuietStatusChannel(): Promise<void> {
  if (Platform.OS !== 'android') {
    return;
  }

  await setNotificationChannelAsync('quiet-status', {
    name: 'Quiet status',
    importance: AndroidImportance.LOW,
    description: 'Alerts when a quiet window starts or ends',
    sound: null,
    vibrationPattern: null,
    enableVibrate: false,
    showBadge: false,
  });
}

export async function getNotificationPermissionGranted(): Promise<boolean> {
  const current = await getPermissionsAsync();
  return current.granted;
}

/** Request local notification permission (and create the Android channel first). */
export async function requestNotificationPermission(): Promise<PermissionActionResult> {
  try {
    await ensureQuietStatusChannel();
    const current = await getPermissionsAsync();
    if (current.granted) {
      return 'granted';
    }
    const next = await requestPermissionsAsync();
    return next.granted ? 'granted' : 'opened';
  } catch {
    return 'error';
  }
}

/** Open system Do Not Disturb / notification policy access (Android). */
export async function openDndAccessSettings(): Promise<PermissionActionResult> {
  if (Platform.OS !== 'android') {
    return 'unsupported';
  }

  try {
    const pkg = androidPackageName();
    if (pkg) {
      await IntentLauncher.startActivityAsync(
        IntentLauncher.ActivityAction.NOTIFICATION_POLICY_ACCESS_DETAIL_SETTINGS,
        { data: `package:${pkg}` }
      );
      return 'opened';
    }

    await IntentLauncher.startActivityAsync(
      IntentLauncher.ActivityAction.NOTIFICATION_POLICY_ACCESS_SETTINGS
    );
    return 'opened';
  } catch {
    try {
      await IntentLauncher.startActivityAsync(
        IntentLauncher.ActivityAction.NOTIFICATION_POLICY_ACCESS_SETTINGS
      );
      return 'opened';
    } catch {
      return 'error';
    }
  }
}

/** Whether Android exact-alarm permission is currently granted (false off Android). */
export async function getExactAlarmPermissionGranted(): Promise<boolean> {
  if (Platform.OS !== 'android') {
    return false;
  }

  try {
    const current = await getExactAlarmPermissionsAsync();
    return current.granted;
  } catch {
    return false;
  }
}

/** Request / open exact alarm settings (Android 12+). */
export async function requestExactAlarmPermission(): Promise<PermissionActionResult> {
  if (Platform.OS !== 'android') {
    return 'unsupported';
  }

  try {
    const current = await getExactAlarmPermissionsAsync();
    if (current.granted) {
      return 'granted';
    }
    const next = await requestExactAlarmPermissionsAsync();
    return next.granted ? 'granted' : 'opened';
  } catch {
    try {
      const pkg = androidPackageName();
      await IntentLauncher.startActivityAsync(
        IntentLauncher.ActivityAction.REQUEST_SCHEDULE_EXACT_ALARM,
        pkg ? { data: `package:${pkg}` } : undefined
      );
      return 'opened';
    } catch {
      return 'error';
    }
  }
}

/** Open battery optimization settings so OEMs do not kill scheduled quiet windows. */
export async function openBatteryOptimizationSettings(): Promise<PermissionActionResult> {
  if (Platform.OS !== 'android') {
    return 'unsupported';
  }

  try {
    await IntentLauncher.startActivityAsync(
      IntentLauncher.ActivityAction.IGNORE_BATTERY_OPTIMIZATION_SETTINGS
    );
    return 'opened';
  } catch {
    try {
      await Linking.openSettings();
      return 'opened';
    } catch {
      return 'error';
    }
  }
}

export function isAndroidPermissionsPlatform(): boolean {
  return Platform.OS === 'android';
}
