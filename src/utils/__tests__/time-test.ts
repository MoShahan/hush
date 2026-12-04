import {
  dateToMinutes,
  formatMinutes,
  formatTimeRange,
  minutesToDate,
  overnightRangeHint,
} from '@/utils/time';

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

  test('formatTimeRange and overnightRangeHint label overnight windows', () => {
    expect(formatTimeRange(9 * 60, 17 * 60)).toBe('09:00 – 17:00');
    expect(formatTimeRange(22 * 60, 6 * 60)).toBe('22:00 – 06:00 · overnight');
    expect(formatTimeRange(9 * 60, 9 * 60)).toBe('09:00 – 09:00 · all day');

    expect(overnightRangeHint(9 * 60, 17 * 60)).toBeNull();
    expect(overnightRangeHint(22 * 60, 6 * 60)).toContain('overnight');
    expect(overnightRangeHint(9 * 60, 9 * 60)).toContain('24 hours');
  });
});
