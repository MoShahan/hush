import {
  clampMinutes,
  createQuietSchedule,
  normalizeDays,
  updateQuietSchedule,
} from '@/services/schedule-factory';

describe('schedule factory', () => {
  test('createQuietSchedule assigns id and clamps minutes', () => {
    const schedule = createQuietSchedule({
      name: '  Work  ',
      startMinutes: 9 * 60,
      endMinutes: 25 * 60,
      days: [1, 1, 2, 9, -1],
      mode: 'silent',
    });

    expect(schedule.name).toBe('Work');
    expect(schedule.id.startsWith('sch_')).toBe(true);
    expect(schedule.endMinutes).toBe(60);
    expect(schedule.days).toEqual([1, 2]);
    expect(schedule.enabled).toBe(true);
  });

  test('normalizeDays and clampMinutes edge cases', () => {
    expect(normalizeDays([6, 0, 0])).toEqual([0, 6]);
    expect(clampMinutes(-30)).toBe(1410);
  });

  test('updateQuietSchedule bumps updatedAt', () => {
    const created = createQuietSchedule(
      {
        name: 'Sleep',
        startMinutes: 22 * 60,
        endMinutes: 6 * 60,
        days: [0, 1, 2, 3, 4, 5, 6],
        mode: 'vibrate',
      },
      1000
    );

    const updated = updateQuietSchedule(created, { mode: 'silent', enabled: false }, 2000);
    expect(updated.mode).toBe('silent');
    expect(updated.enabled).toBe(false);
    expect(updated.createdAt).toBe(1000);
    expect(updated.updatedAt).toBe(2000);
  });
});
