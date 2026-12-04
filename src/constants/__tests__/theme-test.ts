import { Colors, resolveColorScheme, Spacing, Radius, Typography } from '@/constants/theme';

describe('theme tokens', () => {
  test('light and dark palettes share the same keys', () => {
    expect(Object.keys(Colors.light).sort()).toEqual(Object.keys(Colors.dark).sort());
  });

  test('spacing uses a 4-point grid for semantic keys', () => {
    expect(Spacing.xs % 4).toBe(0);
    expect(Spacing.sm % 4).toBe(0);
    expect(Spacing.lg % 4).toBe(0);
  });

  test('radius and typography tokens are defined', () => {
    expect(Radius.md).toBeGreaterThan(0);
    expect(Typography.time.fontSize).toBeGreaterThan(Typography.body.fontSize);
  });

  test('resolveColorScheme honors explicit preference over system', () => {
    expect(resolveColorScheme('light', 'dark')).toBe('light');
    expect(resolveColorScheme('dark', 'light')).toBe('dark');
    expect(resolveColorScheme('system', 'dark')).toBe('dark');
    expect(resolveColorScheme('system', 'light')).toBe('light');
    expect(resolveColorScheme('system', null)).toBe('light');
  });
});
