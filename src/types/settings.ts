import type { ThemePreference } from '@/constants/theme';
import type { RingerMode } from '@/types/schedule';

export type AppSettings = {
  /** Master pause — when false, no schedule mutes the phone. */
  globalEnabled: boolean;
  /** Restore the pre-quiet ringer mode when a window ends. */
  restorePreviousMode: boolean;
  /** Local notifications when quiet starts/ends. */
  notifyOnQuietChange: boolean;
  theme: ThemePreference;
  /** First-run permission onboarding finished (or skipped). */
  onboardingCompleted: boolean;
};

export type RuntimeState = {
  previousRingerMode: RingerMode | null;
  activeScheduleId: string | null;
};

export const DEFAULT_APP_SETTINGS: AppSettings = {
  globalEnabled: true,
  restorePreviousMode: true,
  notifyOnQuietChange: true,
  theme: 'system',
  onboardingCompleted: false,
};

export const DEFAULT_RUNTIME_STATE: RuntimeState = {
  previousRingerMode: null,
  activeScheduleId: null,
};
