import { findOverlappingSchedules, formatOverlapWarning } from '@/services/schedule-overlap';
import type { QuietSchedule } from '@/types/schedule';

function schedule(partial: Partial<QuietSchedule> & Pick<QuietSchedule, 'id'>): QuietSchedule {
  return {
    name: partial.name ?? partial.id,
    startMinutes: partial.startMinutes ?? 9 * 60,
    endMinutes: partial.endMinutes ?? 17 * 60,
    days: partial.days ?? [1, 2, 3, 4, 5],
    mode: partial.mode ?? 'silent',
    enabled: partial.enabled ?? true,
    createdAt: 0,
    updatedAt: 0,
    ...partial,
  };
}

describe('findOverlappingSchedules', () => {
  const work = schedule({
    id: 'work',
    name: 'Work',
    startMinutes: 9 * 60,
    endMinutes: 17 * 60,
    days: [1, 2, 3, 4, 5],
  });

  test('returns enabled overlaps and skips self id', () => {
    const overlaps = findOverlappingSchedules(
      {
        id: 'work',
        startMinutes: 12 * 60,
        endMinutes: 13 * 60,
        days: [1],
        enabled: true,
      },
      [
        work,
        schedule({
          id: 'meeting',
          name: 'Meeting',
          startMinutes: 12 * 60,
          endMinutes: 13 * 60,
          days: [1],
        }),
      ]
    );

    expect(overlaps.map((item) => item.id)).toEqual(['meeting']);
  });

  test('ignores disabled candidates and non-overlapping days', () => {
    expect(
      findOverlappingSchedules(
        {
          startMinutes: 9 * 60,
          endMinutes: 17 * 60,
          days: [1],
          enabled: false,
        },
        [work]
      )
    ).toEqual([]);

    expect(
      findOverlappingSchedules(
        {
          startMinutes: 9 * 60,
          endMinutes: 17 * 60,
          days: [0],
          enabled: true,
        },
        [work]
      )
    ).toEqual([]);
  });
});

describe('formatOverlapWarning', () => {
  test('formats singular and plural warnings', () => {
    expect(formatOverlapWarning([])).toBeNull();
    expect(formatOverlapWarning([schedule({ id: 'work', name: 'Work' })])).toContain(
      'Overlaps with "Work"'
    );
    expect(
      formatOverlapWarning([
        schedule({ id: 'work', name: 'Work' }),
        schedule({ id: 'class', name: 'Class' }),
      ])
    ).toContain('Overlaps with 2 schedules');
  });
});
