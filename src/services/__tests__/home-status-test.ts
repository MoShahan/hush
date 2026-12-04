import { getHomeQuietStatus } from '@/services/home-status';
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

describe('getHomeQuietStatus', () => {
  test('reports paused when globalEnabled is false', () => {
    const work = schedule({ id: 'work' });
    const status = getHomeQuietStatus([work], false, new Date('2026-03-09T10:00:00'));
    expect(status.isQuiet).toBe(false);
    expect(status.detail.toLowerCase()).toContain('paused');
  });

  test('reports quiet now with until time while active', () => {
    const work = schedule({
      id: 'work',
      name: 'Work',
      startMinutes: 9 * 60,
      endMinutes: 17 * 60,
      days: [1],
    });
    const status = getHomeQuietStatus([work], true, new Date('2026-03-09T10:00:00'));
    expect(status.isQuiet).toBe(true);
    expect(status.detail).toContain('until');
    expect(status.detail).toContain('Work');
  });

  test('reports next upcoming window when sound is on', () => {
    const work = schedule({
      id: 'work',
      name: 'Work',
      startMinutes: 9 * 60,
      endMinutes: 17 * 60,
      days: [1, 2],
    });
    const status = getHomeQuietStatus([work], true, new Date('2026-03-09T18:00:00'));
    expect(status.isQuiet).toBe(false);
    expect(status.detail.startsWith('Next:')).toBe(true);
    expect(status.detail).toContain('Work');
  });

  test('empty schedules prompt adding one', () => {
    const status = getHomeQuietStatus([], true, new Date('2026-03-09T10:00:00'));
    expect(status.isQuiet).toBe(false);
    expect(status.detail.toLowerCase()).toContain('add a schedule');
  });
});
