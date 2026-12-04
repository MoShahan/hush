/**
 * Apply / end quiet ringer sessions from JS.
 * Persists `previousRingerMode` + `activeScheduleId` to AsyncStorage and native prefs
 * so AlarmManager receivers and launch reconcile stay aligned.
 */

import { notifyQuietEnded, notifyQuietStarted } from '@/services/quiet-notifications';
import {
  checkDndAccess,
  getRingerMode,
  isRingerModuleAvailable,
  setRingerMode,
  updateSchedulerRuntime,
} from '@/services/ringer';
import { loadRuntimeState, loadSettings, patchRuntimeState } from '@/stores/settings-store';
import type { QuietMode, RingerMode } from '@/types/schedule';
import type { RuntimeState } from '@/types/settings';

/** Mirror runtime into native SharedPreferences for boot / alarm receivers. */
async function persistRuntimeEverywhere(runtime: RuntimeState): Promise<void> {
  await updateSchedulerRuntime({
    previousRingerMode: runtime.previousRingerMode,
    activeScheduleId: runtime.activeScheduleId,
  });
}

export class QuietSessionError extends Error {
  readonly code: 'DND_REQUIRED' | 'UNAVAILABLE' | 'APPLY_FAILED';

  constructor(code: QuietSessionError['code'], message: string) {
    super(message);
    this.name = 'QuietSessionError';
    this.code = code;
  }
}

export type QuietSessionNotifyOptions = {
  /** When false, skip local status notifications (e.g. launch reconcile). */
  notify?: boolean;
};

export type ApplyQuietResult = {
  applied: QuietMode;
  previousRingerMode: RingerMode;
  activeScheduleId: string;
};

export type EndQuietResult = {
  restored: RingerMode | null;
  runtime: RuntimeState;
};

/**
 * Enter a quiet window: persist the pre-quiet ringer (once), then apply silent/vibrate.
 * If already in a quiet session, keeps the original previousRingerMode.
 */
export async function applyQuietMode(
  scheduleId: string,
  mode: QuietMode,
  options: QuietSessionNotifyOptions = {}
): Promise<ApplyQuietResult> {
  const { notify = true } = options;

  if (!isRingerModuleAvailable()) {
    throw new QuietSessionError(
      'UNAVAILABLE',
      'Ringer control requires an Android development build.'
    );
  }

  if (!(await checkDndAccess())) {
    throw new QuietSessionError(
      'DND_REQUIRED',
      'Do Not Disturb access is required before applying quiet mode.'
    );
  }

  const runtime = await loadRuntimeState();
  const enteringQuiet = runtime.activeScheduleId == null;
  const current = await getRingerMode();
  const previousRingerMode = enteringQuiet ? current : (runtime.previousRingerMode ?? current);

  try {
    await setRingerMode(mode);
  } catch (error) {
    throw new QuietSessionError(
      'APPLY_FAILED',
      error instanceof Error ? error.message : 'Failed to apply quiet mode.'
    );
  }

  const runtimeNext = await patchRuntimeState({
    previousRingerMode,
    activeScheduleId: scheduleId,
  });
  await persistRuntimeEverywhere(runtimeNext);

  if (notify && enteringQuiet) {
    try {
      await notifyQuietStarted(mode);
    } catch {
      // Status alerts are best-effort.
    }
  }

  return {
    applied: mode,
    previousRingerMode,
    activeScheduleId: scheduleId,
  };
}

/**
 * Leave the active quiet window. Restores previousRingerMode when Settings allow it.
 */
export async function endQuietMode(
  options: QuietSessionNotifyOptions = {}
): Promise<EndQuietResult> {
  const { notify = true } = options;

  if (!isRingerModuleAvailable()) {
    throw new QuietSessionError(
      'UNAVAILABLE',
      'Ringer control requires an Android development build.'
    );
  }

  const settings = await loadSettings();
  const runtime = await loadRuntimeState();
  const wasActive = runtime.activeScheduleId != null;
  let restored: RingerMode | null = null;

  if (settings.restorePreviousMode && runtime.previousRingerMode) {
    try {
      restored = await setRingerMode(runtime.previousRingerMode);
    } catch (error) {
      throw new QuietSessionError(
        'APPLY_FAILED',
        error instanceof Error ? error.message : 'Failed to restore previous ringer mode.'
      );
    }
  }

  const next = await patchRuntimeState({
    previousRingerMode: null,
    activeScheduleId: null,
  });
  await persistRuntimeEverywhere(next);

  if (notify && wasActive) {
    try {
      await notifyQuietEnded();
    } catch {
      // Status alerts are best-effort.
    }
  }

  return { restored, runtime: next };
}
