import {
  getMinuteOfDay,
  getNextOccurrence,
  isOvernight,
  isScheduleActiveAt,
  isWithinTimeRange,
  pickMostQuietMode,
  resolveActiveQuietMode,
  schedulesOverlap,
} from '@/services/schedule';
import type { QuietSchedule } from '@/types/schedule';

function minutes(hours: number, mins = 0): number {
  return hours * 60 + mins;
}

function at(isoLocal: string): Date {
  // Parse as local wall time: '2026-03-09T10:30:00'
  return new Date(isoLocal);
}

function schedule(partial: Partial<QuietSchedule> & Pick<QuietSchedule, 'id'>): QuietSchedule {
  return {
    name: partial.name ?? partial.id,
    startMinutes: partial.startMinutes ?? minutes(9),
    endMinutes: partial.endMinutes ?? minutes(17),
    days: partial.days ?? [1, 2, 3, 4, 5],
    mode: partial.mode ?? 'silent',
    enabled: partial.enabled ?? true,
    createdAt: 0,
    updatedAt: 0,
    ...partial,
  };
}

describe('schedule time helpers', () => {
  test('getMinuteOfDay maps hours and minutes', () => {
    expect(getMinuteOfDay(at('2026-03-09T09:00:00'))).toBe(540);
    expect(getMinuteOfDay(at('2026-03-09T18:30:00'))).toBe(1110);
  });

  test('isWithinTimeRange for same-day window is half-open [start, end)', () => {
    expect(isWithinTimeRange(minutes(9), minutes(9), minutes(17))).toBe(true);
    expect(isWithinTimeRange(minutes(12), minutes(9), minutes(17))).toBe(true);
    expect(isWithinTimeRange(minutes(17), minutes(9), minutes(17))).toBe(false);
    expect(isWithinTimeRange(minutes(8, 59), minutes(9), minutes(17))).toBe(false);
  });

  test('getNextOccurrence returns next start on a matching weekday', () => {
    const work = schedule({
      id: 'work',
      startMinutes: minutes(9),
      endMinutes: minutes(17),
      days: [1, 2, 3, 4, 5],
    });

    // Monday 2026-03-09 10:00 → next start Tuesday 09:00
    const next = getNextOccurrence(work, at('2026-03-09T10:00:00'), 'start');
    expect(next).not.toBeNull();
    expect(next?.type).toBe('start');
    expect(next?.at.toISOString()).toBe(at('2026-03-10T09:00:00').toISOString());
  });

  test('getNextOccurrence returns same-day start when still upcoming', () => {
    const work = schedule({
      id: 'work',
      startMinutes: minutes(9),
      endMinutes: minutes(17),
      days: [1],
    });

    const next = getNextOccurrence(work, at('2026-03-09T08:00:00'), 'start');
    expect(next?.at.toISOString()).toBe(at('2026-03-09T09:00:00').toISOString());
  });

  test('getNextOccurrence returns null for disabled schedules', () => {
    const work = schedule({ id: 'work', enabled: false });
    expect(getNextOccurrence(work, at('2026-03-09T08:00:00'), 'start')).toBeNull();
  });

  test('isScheduleActiveAt respects weekday and time', () => {
    const work = schedule({
      id: 'work',
      startMinutes: minutes(9),
      endMinutes: minutes(17),
      days: [1, 2, 3, 4, 5],
    });

    expect(isScheduleActiveAt(work, at('2026-03-09T10:00:00'))).toBe(true); // Mon
    expect(isScheduleActiveAt(work, at('2026-03-08T10:00:00'))).toBe(false); // Sun
    expect(isScheduleActiveAt(work, at('2026-03-09T08:00:00'))).toBe(false);
  });
});

describe('overnight ranges', () => {
  test('isOvernight when end is before or equal to start', () => {
    expect(isOvernight(minutes(22), minutes(6))).toBe(true);
    expect(isOvernight(minutes(0), minutes(0))).toBe(true);
    expect(isOvernight(minutes(9), minutes(17))).toBe(false);
  });

  test('isWithinTimeRange wraps past midnight', () => {
    expect(isWithinTimeRange(minutes(23), minutes(22), minutes(6))).toBe(true);
    expect(isWithinTimeRange(minutes(3), minutes(22), minutes(6))).toBe(true);
    expect(isWithinTimeRange(minutes(6), minutes(22), minutes(6))).toBe(false);
    expect(isWithinTimeRange(minutes(12), minutes(22), minutes(6))).toBe(false);
  });

  test('isScheduleActiveAt stays active after midnight for overnight schedules', () => {
    // Monday night sleep
    const sleep = schedule({
      id: 'sleep',
      startMinutes: minutes(22),
      endMinutes: minutes(6),
      days: [1],
      mode: 'silent',
    });

    expect(isScheduleActiveAt(sleep, at('2026-03-09T23:00:00'))).toBe(true); // Mon 23:00
    expect(isScheduleActiveAt(sleep, at('2026-03-10T03:00:00'))).toBe(true); // Tue 03:00
    expect(isScheduleActiveAt(sleep, at('2026-03-10T07:00:00'))).toBe(false); // Tue 07:00
    expect(isScheduleActiveAt(sleep, at('2026-03-10T23:00:00'))).toBe(false); // Tue night (not scheduled)
  });

  test('getNextOccurrence end for overnight lands on following morning', () => {
    const sleep = schedule({
      id: 'sleep',
      startMinutes: minutes(22),
      endMinutes: minutes(6),
      days: [1],
    });

    const nextEnd = getNextOccurrence(sleep, at('2026-03-09T21:00:00'), 'end');
    expect(nextEnd?.at.toISOString()).toBe(at('2026-03-10T06:00:00').toISOString());
  });
});

describe('overlap and most-quiet-wins', () => {
  test('pickMostQuietMode prefers silent over vibrate', () => {
    expect(pickMostQuietMode(['vibrate', 'silent'])).toBe('silent');
    expect(pickMostQuietMode(['vibrate'])).toBe('vibrate');
    expect(pickMostQuietMode([])).toBeNull();
  });

  test('schedulesOverlap detects shared day and overlapping times', () => {
    const work = schedule({
      id: 'work',
      startMinutes: minutes(9),
      endMinutes: minutes(17),
      days: [1, 2, 3, 4, 5],
      mode: 'vibrate',
    });
    const meeting = schedule({
      id: 'meeting',
      startMinutes: minutes(12),
      endMinutes: minutes(13),
      days: [1],
      mode: 'silent',
    });

    expect(schedulesOverlap(work, meeting)).toBe(true);
  });

  test('schedulesOverlap is false when days or times do not intersect', () => {
    const weekday = schedule({
      id: 'weekday',
      startMinutes: minutes(9),
      endMinutes: minutes(17),
      days: [1, 2, 3, 4, 5],
    });
    const weekend = schedule({
      id: 'weekend',
      startMinutes: minutes(9),
      endMinutes: minutes(17),
      days: [0, 6],
    });
    const evening = schedule({
      id: 'evening',
      startMinutes: minutes(18),
      endMinutes: minutes(21),
      days: [1, 2, 3, 4, 5],
    });

    expect(schedulesOverlap(weekday, weekend)).toBe(false);
    expect(schedulesOverlap(weekday, evening)).toBe(false);
  });

  test('resolveActiveQuietMode picks silent when vibrate and silent overlap', () => {
    const vibrate = schedule({
      id: 'vibrate',
      startMinutes: minutes(9),
      endMinutes: minutes(17),
      days: [1],
      mode: 'vibrate',
    });
    const silent = schedule({
      id: 'silent',
      startMinutes: minutes(12),
      endMinutes: minutes(13),
      days: [1],
      mode: 'silent',
    });

    const result = resolveActiveQuietMode([vibrate, silent], at('2026-03-09T12:30:00'));
    expect(result?.mode).toBe('silent');
    expect(result?.scheduleIds).toEqual(['silent']);
  });

  test('resolveActiveQuietMode returns null when nothing is active', () => {
    const work = schedule({
      id: 'work',
      startMinutes: minutes(9),
      endMinutes: minutes(17),
      days: [1],
    });

    expect(resolveActiveQuietMode([work], at('2026-03-09T20:00:00'))).toBeNull();
  });
});
