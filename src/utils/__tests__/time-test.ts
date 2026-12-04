import { dateToMinutes, formatMinutes, minutesToDate } from '@/utils/time';

describe('time utils', () => {
  test('formatMinutes pads hours and minutes', () => {
    expect(formatMinutes(0)).toBe('00:00');
    expect(formatMinutes(9 * 60 + 5)).toBe('09:05');
    expect(formatMinutes(23 * 60 + 59)).toBe('23:59');
  });

  test('formatMinutes wraps out-of-range values', () => {
    expect(formatMinutes(25 * 60)).toBe('01:00');
    expect(formatMinutes(-30)).toBe('23:30');
  });

  test('minutesToDate / dateToMinutes round-trip', () => {
    const date = minutesToDate(17 * 60 + 45);
    expect(dateToMinutes(date)).toBe(17 * 60 + 45);
  });
});
