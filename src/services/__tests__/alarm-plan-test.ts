import { alarmRequestCode, buildAlarmPlan, schedulesSnapshotJson } from '@/services/alarm-plan';
import type { QuietSchedule } from '@/types/schedule';

function minutes(hours: number, mins = 0): number {
  return hours * 60 + mins;
}

function at(isoLocal: string): Date {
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

describe('alarmRequestCode', () => {
  test('is stable and positive for the same schedule/kind', () => {
    const a = alarmRequestCode('work', 'start');
    const b = alarmRequestCode('work', 'start');
    expect(a).toBe(b);
    expect(a).toBeGreaterThanOrEqual(0);
    expect(alarmRequestCode('work', 'end')).not.toBe(a);
  });
});

describe('buildAlarmPlan', () => {
  test('returns empty when globally paused', () => {
    const work = schedule({ id: 'work' });
    expect(buildAlarmPlan([work], false, at('2026-03-09T08:00:00'))).toEqual([]);
  });

  test('schedules next start and end for an enabled weekday window', () => {
    const work = schedule({
      id: 'work',
      startMinutes: minutes(9),
      endMinutes: minutes(17),
      days: [1],
    });

    const plan = buildAlarmPlan([work], true, at('2026-03-09T08:00:00'));
    expect(plan).toHaveLength(2);
    expect(plan[0]?.kind).toBe('start');
    expect(plan[0]?.targetMode).toBe('silent');
    expect(plan[0]?.triggerAtMillis).toBe(at('2026-03-09T09:00:00').getTime());
    expect(plan[1]?.kind).toBe('end');
    expect(plan[1]?.targetMode).toBeNull();
    expect(plan[1]?.triggerAtMillis).toBe(at('2026-03-09T17:00:00').getTime());
  });

  test('handles overnight windows with end on the next calendar day', () => {
    const sleep = schedule({
      id: 'sleep',
      startMinutes: minutes(22),
      endMinutes: minutes(6),
      days: [1], // Monday night → Tuesday morning
      mode: 'vibrate',
    });

    // Monday 20:00 → start Mon 22:00, end Tue 06:00
    const plan = buildAlarmPlan([sleep], true, at('2026-03-09T20:00:00'));
    expect(plan).toHaveLength(2);
    expect(plan[0]?.kind).toBe('start');
    expect(plan[0]?.triggerAtMillis).toBe(at('2026-03-09T22:00:00').getTime());
    expect(plan[0]?.targetMode).toBe('vibrate');
    expect(plan[1]?.kind).toBe('end');
    expect(plan[1]?.triggerAtMillis).toBe(at('2026-03-10T06:00:00').getTime());
    expect(plan[1]?.targetMode).toBeNull();
  });

  test('most-quiet-wins when overlapping schedules share a fire instant', () => {
    const soft = schedule({
      id: 'soft',
      startMinutes: minutes(9),
      endMinutes: minutes(12),
      days: [1],
      mode: 'vibrate',
    });
    const hard = schedule({
      id: 'hard',
      startMinutes: minutes(9),
      endMinutes: minutes(17),
      days: [1],
      mode: 'silent',
    });

    const plan = buildAlarmPlan([soft, hard], true, at('2026-03-09T08:00:00'));
    const starts = plan.filter((item) => item.kind === 'start');
    expect(starts).toHaveLength(2);
    expect(starts.every((item) => item.targetMode === 'silent')).toBe(true);

    const softEnd = plan.find((item) => item.scheduleId === 'soft' && item.kind === 'end');
    expect(softEnd?.targetMode).toBe('silent');
  });

  test('skips disabled schedules', () => {
    const work = schedule({ id: 'work', enabled: false });
    expect(buildAlarmPlan([work], true, at('2026-03-09T08:00:00'))).toEqual([]);
  });
});

describe('schedulesSnapshotJson', () => {
  test('serializes fields the native evaluator needs', () => {
    const work = schedule({
      id: 'work',
      startMinutes: minutes(9),
      endMinutes: minutes(17),
      days: [1, 2],
      mode: 'silent',
    });
    expect(JSON.parse(schedulesSnapshotJson([work]))).toEqual([
      {
        id: 'work',
        startMinutes: 540,
        endMinutes: 1020,
        days: [1, 2],
        mode: 'silent',
        enabled: true,
      },
    ]);
  });
});
