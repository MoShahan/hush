/**
 * UI gate before enabling a quiet schedule.
 * Blocks when the ringer module is missing (Expo Go) or DND access is not granted,
 * and shows actionable alerts with deep links when possible.
 */

import { Alert } from 'react-native';

import {
  checkDndAccess,
  isRingerModuleAvailable,
  requestDndAccess,
  RingerUnavailableError,
} from '@/services/ringer';

export type ScheduleEnableBlockReason = 'unavailable' | 'dnd';

/** Why enabling a schedule is blocked, or null when enabling is allowed. */
export async function getScheduleEnableBlock(): Promise<ScheduleEnableBlockReason | null> {
  if (!isRingerModuleAvailable()) {
    return 'unavailable';
  }

  try {
    const granted = await checkDndAccess();
    return granted ? null : 'dnd';
  } catch (error) {
    if (error instanceof RingerUnavailableError) {
      return 'unavailable';
    }
    throw error;
  }
}

function promptUnavailable(): Promise<boolean> {
  return new Promise((resolve) => {
    Alert.alert(
      'Development build required',
      'Hush needs an Android development build to change ringer mode. Expo Go cannot mute your phone.',
      [{ text: 'OK', onPress: () => resolve(false) }]
    );
  });
}

function promptDndAccess(): Promise<boolean> {
  return new Promise((resolve) => {
    Alert.alert(
      'Do Not Disturb access required',
      'Allow Hush to change Silent / Vibrate before enabling a quiet schedule.',
      [
        { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
        {
          text: 'Open settings',
          onPress: () => {
            void (async () => {
              try {
                await requestDndAccess();
                resolve(await checkDndAccess());
              } catch {
                resolve(false);
              }
            })();
          },
        },
      ]
    );
  });
}

/**
 * Gate for turning a schedule on. Shows an actionable alert when blocked.
 * Returns true only when enabling may proceed.
 */
export async function ensureScheduleEnableAllowed(): Promise<boolean> {
  const block = await getScheduleEnableBlock();
  if (!block) {
    return true;
  }
  if (block === 'unavailable') {
    return promptUnavailable();
  }
  return promptDndAccess();
}
