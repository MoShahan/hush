import { requireOptionalNativeModule } from 'expo';
import { Platform } from 'react-native';

import type { QuietMode, RingerMode } from '@/types/schedule';

export type ExactAlarmInput = {
  requestCode: number;
  triggerAtMillis: number;
  kind: 'start' | 'end';
  scheduleId: string;
  targetMode: QuietMode | null;
};

export type ExactAlarmReplaceMeta = {
  schedulesJson: string;
  globalEnabled: boolean;
  restorePreviousMode: boolean;
  notifyOnQuietChange: boolean;
};

export type SchedulerRuntimeInput = {
  previousRingerMode: RingerMode | null;
  activeScheduleId: string | null;
};

type HushRingerNativeModule = {
  getRingerMode(): Promise<RingerMode>;
  setRingerMode(mode: RingerMode): Promise<RingerMode>;
  checkDndAccess(): Promise<boolean>;
  requestDndAccess(): Promise<void>;
  canScheduleExactAlarms(): Promise<boolean>;
  replaceExactAlarms(alarms: ExactAlarmInput[], meta: ExactAlarmReplaceMeta): Promise<number>;
  cancelAllExactAlarms(): Promise<void>;
  rescheduleExactAlarmsFromSnapshot(): Promise<number>;
  updateSchedulerRuntime(state: SchedulerRuntimeInput): Promise<void>;
  getSchedulerRuntime(): Promise<SchedulerRuntimeInput>;
};

const RINGER_MODES: readonly RingerMode[] = ['normal', 'vibrate', 'silent'];

export class RingerUnavailableError extends Error {
  readonly code = 'RINGER_UNAVAILABLE';

  constructor(message = 'Ringer control requires an Android development build.') {
    super(message);
    this.name = 'RingerUnavailableError';
  }
}

export class InvalidRingerModeError extends Error {
  readonly code = 'INVALID_RINGER_MODE';

  constructor(mode: string) {
    super(`Invalid ringer mode: ${mode}. Expected normal, vibrate, or silent.`);
    this.name = 'InvalidRingerModeError';
  }
}

export function isRingerMode(value: string): value is RingerMode {
  return (RINGER_MODES as readonly string[]).includes(value);
}

export function assertRingerMode(mode: string): RingerMode {
  if (!isRingerMode(mode)) {
    throw new InvalidRingerModeError(mode);
  }
  return mode;
}

function getNativeModule(): HushRingerNativeModule | null {
  if (Platform.OS !== 'android') {
    return null;
  }
  return requireOptionalNativeModule<HushRingerNativeModule>('HushRinger');
}

/** True when the local Expo Module is linked (dev/production Android build). */
export function isRingerModuleAvailable(): boolean {
  return getNativeModule() != null;
}

function requireNative(): HushRingerNativeModule {
  const native = getNativeModule();
  if (!native) {
    throw new RingerUnavailableError();
  }
  return native;
}

export async function getRingerMode(): Promise<RingerMode> {
  const mode = await requireNative().getRingerMode();
  return assertRingerMode(mode);
}

export async function setRingerMode(mode: RingerMode): Promise<RingerMode> {
  const next = assertRingerMode(mode);
  const applied = await requireNative().setRingerMode(next);
  return assertRingerMode(applied);
}

export async function checkDndAccess(): Promise<boolean> {
  return requireNative().checkDndAccess();
}

/** Opens system Do Not Disturb / notification policy access settings. */
export async function requestDndAccess(): Promise<void> {
  await requireNative().requestDndAccess();
}

/**
 * Convenience: open DND settings when missing, otherwise no-op.
 * Returns whether access is granted after the attempt.
 */
export async function ensureDndAccess(): Promise<boolean> {
  if (await checkDndAccess()) {
    return true;
  }
  await requestDndAccess();
  return checkDndAccess();
}

export async function canScheduleExactAlarms(): Promise<boolean> {
  const native = getNativeModule();
  if (!native?.canScheduleExactAlarms) {
    return false;
  }
  return native.canScheduleExactAlarms();
}

export async function replaceExactAlarms(
  alarms: ExactAlarmInput[],
  meta: ExactAlarmReplaceMeta
): Promise<number> {
  return requireNative().replaceExactAlarms(alarms, meta);
}

export async function cancelAllExactAlarms(): Promise<void> {
  const native = getNativeModule();
  if (!native?.cancelAllExactAlarms) {
    return;
  }
  await native.cancelAllExactAlarms();
}

export async function updateSchedulerRuntime(state: SchedulerRuntimeInput): Promise<void> {
  const native = getNativeModule();
  if (!native?.updateSchedulerRuntime) {
    return;
  }
  await native.updateSchedulerRuntime(state);
}

export async function getSchedulerRuntime(): Promise<SchedulerRuntimeInput | null> {
  const native = getNativeModule();
  if (!native?.getSchedulerRuntime) {
    return null;
  }
  const runtime = await native.getSchedulerRuntime();
  return {
    previousRingerMode: runtime.previousRingerMode
      ? assertRingerMode(runtime.previousRingerMode)
      : null,
    activeScheduleId: runtime.activeScheduleId,
  };
}
