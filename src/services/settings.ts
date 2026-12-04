/**
 * Merge helpers for AppSettings and RuntimeState.
 * Fills defaults and rejects invalid theme values from storage.
 */

import type { ThemePreference } from '@/constants/theme';
import {
  DEFAULT_APP_SETTINGS,
  DEFAULT_RUNTIME_STATE,
  type AppSettings,
  type RuntimeState,
} from '@/types/settings';

const THEME_PREFERENCES: ThemePreference[] = ['system', 'light', 'dark'];

/** Normalize a partial/settings blob into a full AppSettings object. */
export function mergeAppSettings(partial?: Partial<AppSettings> | null): AppSettings {
  const theme =
    partial?.theme && THEME_PREFERENCES.includes(partial.theme)
      ? partial.theme
      : DEFAULT_APP_SETTINGS.theme;

  return {
    globalEnabled: partial?.globalEnabled ?? DEFAULT_APP_SETTINGS.globalEnabled,
    restorePreviousMode: partial?.restorePreviousMode ?? DEFAULT_APP_SETTINGS.restorePreviousMode,
    notifyOnQuietChange: partial?.notifyOnQuietChange ?? DEFAULT_APP_SETTINGS.notifyOnQuietChange,
    theme,
    onboardingCompleted: partial?.onboardingCompleted ?? DEFAULT_APP_SETTINGS.onboardingCompleted,
  };
}

/** Normalize runtime persistence (active schedule + previous ringer). */
export function mergeRuntimeState(partial?: Partial<RuntimeState> | null): RuntimeState {
  return {
    previousRingerMode:
      partial?.previousRingerMode === undefined
        ? DEFAULT_RUNTIME_STATE.previousRingerMode
        : partial.previousRingerMode,
    activeScheduleId:
      partial?.activeScheduleId === undefined
        ? DEFAULT_RUNTIME_STATE.activeScheduleId
        : partial.activeScheduleId,
  };
}
