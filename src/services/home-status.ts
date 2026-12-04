/**
 * Home header status copy derived from schedules + global pause.
 * Pure function - no I/O; callers pass current time for testability.
 */

import { getNextOccurrence, resolveActiveQuietMode } from '@/services/schedule';
import type { QuietSchedule } from '@/types/schedule';

export type HomeQuietStatus = {
  isQuiet: boolean;
  detail: string;
  activeScheduleId: string | null;
};

function formatClock(date: Date): string {
  const hours24 = date.getHours();
  const minutes = date.getMinutes();
  const suffix = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${hours12}:${minutes.toString().padStart(2, '0')} ${suffix}`;
}

function formatDayLabel(date: Date, now: Date): string {
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  const startOfTarget = new Date(date);
  startOfTarget.setHours(0, 0, 0, 0);
  const dayDiff = Math.round(
    (startOfTarget.getTime() - startOfToday.getTime()) / (24 * 60 * 60 * 1000)
  );

  if (dayDiff === 0) {
    return 'Today';
  }
  if (dayDiff === 1) {
    return 'Tomorrow';
  }

  return date.toLocaleDateString(undefined, { weekday: 'short' });
}

function earliestEnd(
  schedules: QuietSchedule[],
  activeIds: string[],
  now: Date
): { at: Date; schedule: QuietSchedule } | null {
  let best: { at: Date; schedule: QuietSchedule } | null = null;

  for (const schedule of schedules) {
    if (!activeIds.includes(schedule.id)) {
      continue;
    }
    const occurrence = getNextOccurrence(schedule, now, 'end');
    if (!occurrence) {
      continue;
    }
    if (!best || occurrence.at.getTime() < best.at.getTime()) {
      best = { at: occurrence.at, schedule };
    }
  }

  return best;
}

function nextStart(
  schedules: QuietSchedule[],
  now: Date
): { at: Date; schedule: QuietSchedule } | null {
  let best: { at: Date; schedule: QuietSchedule } | null = null;

  for (const schedule of schedules) {
    if (!schedule.enabled) {
      continue;
    }
    const occurrence = getNextOccurrence(schedule, now, 'start');
    if (!occurrence) {
      continue;
    }
    if (!best || occurrence.at.getTime() < best.at.getTime()) {
      best = { at: occurrence.at, schedule };
    }
  }

  return best;
}

/** Home header status from schedules + global pause. */
export function getHomeQuietStatus(
  schedules: QuietSchedule[],
  globalEnabled: boolean,
  now = new Date()
): HomeQuietStatus {
  if (!globalEnabled) {
    return {
      isQuiet: false,
      detail: "Paused - schedules won't mute your phone",
      activeScheduleId: null,
    };
  }

  const active = resolveActiveQuietMode(schedules, now);
  if (active) {
    const end = earliestEnd(schedules, active.scheduleIds, now);
    const scheduleName =
      end?.schedule.name ??
      schedules.find((item) => item.id === active.scheduleIds[0])?.name ??
      'Quiet time';

    if (end) {
      return {
        isQuiet: true,
        detail: `until ${formatClock(end.at)} · ${scheduleName}`,
        activeScheduleId: end.schedule.id,
      };
    }

    return {
      isQuiet: true,
      detail: scheduleName,
      activeScheduleId: active.scheduleIds[0] ?? null,
    };
  }

  const upcoming = nextStart(schedules, now);
  if (upcoming) {
    return {
      isQuiet: false,
      detail: `Next: ${formatDayLabel(upcoming.at, now)} ${formatClock(upcoming.at)} · ${upcoming.schedule.name}`,
      activeScheduleId: null,
    };
  }

  if (schedules.length === 0) {
    return {
      isQuiet: false,
      detail: 'Add a schedule to get started',
      activeScheduleId: null,
    };
  }

  return {
    isQuiet: false,
    detail: 'No upcoming quiet window',
    activeScheduleId: null,
  };
}
