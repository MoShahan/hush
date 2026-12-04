/**
 * Builds the exact AlarmManager plan from schedules + settings.
 * Each planned fire carries the desired ringer after that transition (most-quiet-wins),
 * or null to restore the previous ringer when no window remains.
 */

import { getNextOccurrence, resolveActiveQuietMode } from '@/services/schedule';
import type { QuietMode, QuietSchedule } from '@/types/schedule';

export type AlarmKind = 'start' | 'end';

export type PlannedAlarm = {
  requestCode: number;
  triggerAtMillis: number;
  kind: AlarmKind;
  scheduleId: string;
  /** Mode after this transition; null means restore previous ringer. */
  targetMode: QuietMode | null;
};

/**
 * Stable Android PendingIntent request code - must match
 * `QuietScheduleEvaluator.alarmRequestCode` in the native module.
 */
export function alarmRequestCode(scheduleId: string, kind: AlarmKind): number {
  // Mirror Kotlin `QuietScheduleEvaluator.alarmRequestCode` (Java 32-bit int math).
  let hash = 17;
  hash = (Math.imul(31, hash) + javaStringHash(scheduleId)) | 0;
  hash = (Math.imul(31, hash) + javaStringHash(kind)) | 0;
  return hash & 0x7fffffff;
}

/** Next start/end fires for enabled schedules (empty when globally paused). */
export function buildAlarmPlan(
  schedules: QuietSchedule[],
  globalEnabled: boolean,
  now = new Date()
): PlannedAlarm[] {
  if (!globalEnabled) {
    return [];
  }

  const plan: PlannedAlarm[] = [];

  for (const schedule of schedules) {
    if (!schedule.enabled) {
      continue;
    }

    for (const kind of ['start', 'end'] as const) {
      const occurrence = getNextOccurrence(schedule, now, kind);
      if (!occurrence) {
        continue;
      }

      // Resolve mode at the fire instant so overlapping windows keep most-quiet-wins.
      // At an exclusive end boundary the ending schedule is inactive, so targetMode may be null.
      const active = resolveActiveQuietMode(schedules, occurrence.at);
      plan.push({
        requestCode: alarmRequestCode(schedule.id, kind),
        triggerAtMillis: occurrence.at.getTime(),
        kind,
        scheduleId: schedule.id,
        targetMode: active?.mode ?? null,
      });
    }
  }

  return plan.sort((a, b) => a.triggerAtMillis - b.triggerAtMillis);
}

/** Compact JSON snapshot for the native boot/fire evaluator. */
export function schedulesSnapshotJson(schedules: QuietSchedule[]): string {
  return JSON.stringify(
    schedules.map((schedule) => ({
      id: schedule.id,
      startMinutes: schedule.startMinutes,
      endMinutes: schedule.endMinutes,
      days: schedule.days,
      mode: schedule.mode,
      enabled: schedule.enabled,
    }))
  );
}

/** Java `String.hashCode` - kept in sync with Kotlin `String.hashCode()`. */
function javaStringHash(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (Math.imul(31, hash) + value.charCodeAt(i)) | 0;
  }
  return hash;
}
