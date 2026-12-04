/**
 * Pure schedule math for Hush quiet windows.
 * Owns overnight ranges, next start/end occurrence, overlap detection, and most-quiet-wins.
 * No I/O - used by UI status, alarm planning, and the Kotlin evaluator (keep behavior aligned).
 */

import type { QuietMode, QuietSchedule, RingerMode } from '@/types/schedule';

const MINUTES_PER_DAY = 24 * 60;

/** Quiet ranking: higher = more quiet. */
const QUIET_RANK: Record<RingerMode, number> = {
  normal: 0,
  vibrate: 1,
  silent: 2,
};

/** True when the window crosses midnight (`endMinutes <= startMinutes`, including all-day). */
export function isOvernight(startMinutes: number, endMinutes: number): boolean {
  return endMinutes <= startMinutes;
}

/**
 * Whether `minuteOfDay` falls inside [start, end) on a calendar day,
 * including overnight ranges that wrap past midnight.
 */
export function isWithinTimeRange(
  minuteOfDay: number,
  startMinutes: number,
  endMinutes: number
): boolean {
  if (isOvernight(startMinutes, endMinutes)) {
    return minuteOfDay >= startMinutes || minuteOfDay < endMinutes;
  }

  return minuteOfDay >= startMinutes && minuteOfDay < endMinutes;
}

/** Minutes from local midnight (0-1439). */
export function getMinuteOfDay(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}

/** JS weekday: 0 = Sunday … 6 = Saturday. */
export function getWeekday(date: Date): number {
  return date.getDay();
}

/** True if the schedule applies at the given instant (day + time + enabled). */
export function isScheduleActiveAt(schedule: QuietSchedule, date: Date): boolean {
  if (!schedule.enabled) {
    return false;
  }

  if (!schedule.days.includes(getWeekday(date))) {
    // Overnight: after midnight still belongs to the start day's window.
    if (!isOvernight(schedule.startMinutes, schedule.endMinutes)) {
      return false;
    }

    const previousDay = (getWeekday(date) + 6) % 7;
    if (!schedule.days.includes(previousDay)) {
      return false;
    }

    return getMinuteOfDay(date) < schedule.endMinutes;
  }

  return isWithinTimeRange(getMinuteOfDay(date), schedule.startMinutes, schedule.endMinutes);
}

export type ScheduleOccurrence = {
  scheduleId: string;
  type: 'start' | 'end';
  at: Date;
};

function withTime(base: Date, minutes: number): Date {
  const next = new Date(base);
  next.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
  return next;
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

/**
 * Next start or end fire time for a schedule at or after `from`.
 * Returns null if the schedule has no days or is disabled.
 */
export function getNextOccurrence(
  schedule: QuietSchedule,
  from: Date,
  type: 'start' | 'end'
): ScheduleOccurrence | null {
  if (!schedule.enabled || schedule.days.length === 0) {
    return null;
  }

  const targetMinutes = type === 'start' ? schedule.startMinutes : schedule.endMinutes;
  const overnight = isOvernight(schedule.startMinutes, schedule.endMinutes);

  // Scan up to a week ahead so weekly day sets always find a match.
  for (let offset = 0; offset < 8; offset += 1) {
    const candidateDay = addDays(from, offset);
    const weekday = getWeekday(candidateDay);

    if (type === 'start') {
      if (!schedule.days.includes(weekday)) {
        continue;
      }
    } else if (overnight) {
      // End is on the calendar day after the start day (e.g. Mon 22:00 -> Tue 06:00).
      const startWeekday = (weekday + 6) % 7;
      if (!schedule.days.includes(startWeekday)) {
        continue;
      }
    } else if (!schedule.days.includes(weekday)) {
      continue;
    }

    const at = withTime(candidateDay, targetMinutes);
    // Half-open windows: allow a fire exactly at `from` (e.g. reconcile at start).
    if (at.getTime() >= from.getTime()) {
      return { scheduleId: schedule.id, type, at };
    }
  }

  return null;
}

/** Pick silent over vibrate when multiple quiet modes compete. */
export function pickMostQuietMode(modes: QuietMode[]): QuietMode | null {
  if (modes.length === 0) {
    return null;
  }

  return modes.reduce((best, mode) => (QUIET_RANK[mode] > QUIET_RANK[best] ? mode : best));
}

/** Active schedules at `date`; winner is most quiet (silent > vibrate). */
export function resolveActiveQuietMode(
  schedules: QuietSchedule[],
  date: Date
): { mode: QuietMode; scheduleIds: string[] } | null {
  const active = schedules.filter((schedule) => isScheduleActiveAt(schedule, date));

  if (active.length === 0) {
    return null;
  }

  const mode = pickMostQuietMode(active.map((schedule) => schedule.mode));
  if (!mode) {
    return null;
  }

  return {
    mode,
    scheduleIds: active.filter((schedule) => schedule.mode === mode).map((s) => s.id),
  };
}

/** True if two enabled schedules can overlap on some day/time. */
export function schedulesOverlap(a: QuietSchedule, b: QuietSchedule): boolean {
  if (!a.enabled || !b.enabled) {
    return false;
  }

  const sharedDays = a.days.filter((day) => b.days.includes(day));
  if (sharedDays.length === 0) {
    // Overnight windows can still overlap across day boundaries.
    const aOvernight = isOvernight(a.startMinutes, a.endMinutes);
    const bOvernight = isOvernight(b.startMinutes, b.endMinutes);
    if (!aOvernight && !bOvernight) {
      return false;
    }
  }

  for (let minute = 0; minute < MINUTES_PER_DAY; minute += 1) {
    const inA = isWithinTimeRange(minute, a.startMinutes, a.endMinutes);
    const inB = isWithinTimeRange(minute, b.startMinutes, b.endMinutes);
    if (!inA || !inB) {
      continue;
    }

    // Same calendar day intersection via shared days, or overnight spill.
    if (sharedDays.length > 0) {
      return true;
    }

    if (isOvernight(a.startMinutes, a.endMinutes) || isOvernight(b.startMinutes, b.endMinutes)) {
      // Conservative: overlapping clock ranges with overnight involved.
      return true;
    }
  }

  return false;
}

export { QUIET_RANK, MINUTES_PER_DAY };
