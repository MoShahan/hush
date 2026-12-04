import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { ensureQuietStatusChannel, getNotificationPermissionGranted } from '@/services/permissions';
import { loadSettings } from '@/stores/settings-store';
import type { QuietMode } from '@/types/schedule';

export const QUIET_NOTIFICATION_DATA_OPEN = 'home';

/** Foreground presentation: visible, but no sound/badge spam. */
export function configureQuietNotificationHandler(): void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

export function quietStartedBody(mode: QuietMode): string {
  return mode === 'vibrate' ? 'Hush put your phone on vibrate' : 'Hush put your phone on silent';
}

export function quietEndedBody(): string {
  return 'Hush turned sound back on';
}

async function canPresent(): Promise<boolean> {
  if (Platform.OS === 'web') {
    return false;
  }
  const settings = await loadSettings();
  if (!settings.notifyOnQuietChange) {
    return false;
  }
  if (!(await getNotificationPermissionGranted())) {
    return false;
  }
  await ensureQuietStatusChannel();
  return true;
}

/** Present a local status notification when a quiet window starts. */
export async function notifyQuietStarted(mode: QuietMode): Promise<void> {
  if (!(await canPresent())) {
    return;
  }

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Hush',
      body: quietStartedBody(mode),
      sound: false,
      data: { hushOpen: QUIET_NOTIFICATION_DATA_OPEN },
      ...(Platform.OS === 'android' ? { channelId: 'quiet-status' } : null),
    },
    trigger: null,
  });
}

/** Present a local status notification when quiet ends and sound is restored. */
export async function notifyQuietEnded(): Promise<void> {
  if (!(await canPresent())) {
    return;
  }

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Hush',
      body: quietEndedBody(),
      sound: false,
      data: { hushOpen: QUIET_NOTIFICATION_DATA_OPEN },
      ...(Platform.OS === 'android' ? { channelId: 'quiet-status' } : null),
    },
    trigger: null,
  });
}

/** True when a notification response should navigate to Home. */
export function shouldOpenHomeFromNotificationResponse(
  data: Record<string, unknown> | undefined
): boolean {
  if (!data) {
    return true;
  }
  const open = data.hushOpen;
  return open == null || open === QUIET_NOTIFICATION_DATA_OPEN;
}
