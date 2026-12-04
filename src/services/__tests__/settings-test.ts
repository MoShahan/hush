import { mergeAppSettings, mergeRuntimeState } from '@/services/settings';
import { DEFAULT_APP_SETTINGS, DEFAULT_RUNTIME_STATE } from '@/types/settings';

describe('settings helpers', () => {
  test('mergeAppSettings fills defaults', () => {
    expect(mergeAppSettings()).toEqual(DEFAULT_APP_SETTINGS);
    expect(mergeAppSettings({ globalEnabled: false }).globalEnabled).toBe(false);
    expect(mergeAppSettings({ globalEnabled: false }).notifyOnQuietChange).toBe(true);
    expect(mergeAppSettings().onboardingCompleted).toBe(false);
    expect(mergeAppSettings({ onboardingCompleted: true }).onboardingCompleted).toBe(true);
  });

  test('mergeAppSettings rejects invalid theme values', () => {
    expect(mergeAppSettings({ theme: 'neon' as 'system' }).theme).toBe('system');
  });

  test('mergeRuntimeState preserves nulls', () => {
    expect(mergeRuntimeState()).toEqual(DEFAULT_RUNTIME_STATE);
    expect(mergeRuntimeState({ previousRingerMode: 'silent', activeScheduleId: 'abc' })).toEqual({
      previousRingerMode: 'silent',
      activeScheduleId: 'abc',
    });
  });
});
