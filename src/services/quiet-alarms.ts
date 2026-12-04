/**
 * JS orchestration for exact quiet alarms.
 * Syncs AlarmManager registrations when schedules/settings change, and reconciles
 * ringer + runtime state on launch when an alarm may have fired while JS was dead.
 */

import { buildAlarmPlan, schedulesSnapshotJson } from '@/services/alarm-plan';
import { applyQuietMode, endQuietMode } from '@/services/quiet-session';
import {
  getRingerMode,
  getSchedulerRuntime,
  isRingerModuleAvailable,
  replaceExactAlarms,
  setRingerMode,
} from '@/services/ringer';
import { resolveActiveQuietMode } from '@/services/schedule';
import { loadSchedules } from '@/stores/schedules-store';
import { loadRuntimeState, loadSettings, patchRuntimeState } from '@/stores/settings-store';

export type SyncQuietAlarmsResult = {
  scheduled: number;
  skipped: boolean;
};

/**
 * Cancel and re-register exact start/end alarms from current schedules + settings.
 * No-op outside an Android development build with the ringer module linked.
 */
export async function syncQuietAlarms(now = new Date()): Promise<SyncQuietAlarmsResult> {
  if (!isRingerModuleAvailable()) {
    return { scheduled: 0, skipped: true };
  }

  const [schedules, settings] = await Promise.all([loadSchedules(), loadSettings()]);

  if (!settings.globalEnabled) {
    await replaceExactAlarms([], {
      schedulesJson: schedulesSnapshotJson(schedules),
      globalEnabled: false,
      restorePreviousMode: settings.restorePreviousMode,
      notifyOnQuietChange: settings.notifyOnQuietChange,
    });
    return { scheduled: 0, skipped: false };
  }

  const plan = buildAlarmPlan(schedules, settings.globalEnabled, now);
  const scheduled = await replaceExactAlarms(plan, {
    schedulesJson: schedulesSnapshotJson(schedules),
    globalEnabled: settings.globalEnabled,
    restorePreviousMode: settings.restorePreviousMode,
    notifyOnQuietChange: settings.notifyOnQuietChange,
  });

  return { scheduled, skipped: false };
}

/**
 * On app launch (or focus): if the ringer drifted from the active window, correct it,
 * then refresh AlarmManager registrations.
 */
export async function reconcileQuietSession(now = new Date()): Promise<void> {
  if (!isRingerModuleAvailable()) {
    return;
  }

  // Prefer native runtime after AlarmManager fires while JS was dead.
  try {
    const nativeRuntime = await getSchedulerRuntime();
    if (nativeRuntime) {
      await patchRuntimeState(nativeRuntime);
    }
  } catch {
    // Continue with AsyncStorage runtime.
  }

  const [schedules, settings, runtime] = await Promise.all([
    loadSchedules(),
    loadSettings(),
    loadRuntimeState(),
  ]);

  if (!settings.globalEnabled) {
    if (runtime.activeScheduleId) {
      try {
        await endQuietMode({ notify: false });
      } catch {
        // Best-effort - still sync alarms below.
      }
    }
    await syncQuietAlarms(now);
    return;
  }

  const active = resolveActiveQuietMode(schedules, now);

  try {
    if (active) {
      const scheduleId = active.scheduleIds[0] ?? runtime.activeScheduleId;
      if (!scheduleId) {
        await syncQuietAlarms(now);
        return;
      }

      if (runtime.activeScheduleId == null) {
        // Catch up without notifying - the native alarm path (or user) already handled UX.
        await applyQuietMode(scheduleId, active.mode, { notify: false });
      } else {
        const current = await getRingerMode();
        if (current !== active.mode) {
          await setRingerMode(active.mode);
        }
        // Point runtime at a winning schedule id when overlap membership changed.
        if (runtime.activeScheduleId !== scheduleId) {
          await applyQuietMode(scheduleId, active.mode, { notify: false });
        }
      }
    } else if (runtime.activeScheduleId) {
      await endQuietMode({ notify: false });
    }
  } catch {
    // Drift correction is best-effort when DND is missing or native calls fail.
  }

  await syncQuietAlarms(now);
}
