/** Matches Android AudioManager ringer modes used by Hush. */
export type NativeRingerMode = 'normal' | 'vibrate' | 'silent';

export type NativeAlarmKind = 'start' | 'end';

/** One exact AlarmManager fire planned by JS and registered natively. */
export type NativeExactAlarm = {
  requestCode: number;
  triggerAtMillis: number;
  kind: NativeAlarmKind;
  scheduleId: string;
  /** Quiet mode to apply; null restores the previous ringer when the window ends. */
  targetMode: 'silent' | 'vibrate' | null;
};

export type NativeAlarmReplaceMeta = {
  schedulesJson: string;
  globalEnabled: boolean;
  restorePreviousMode: boolean;
  notifyOnQuietChange: boolean;
};

export type NativeSchedulerRuntime = {
  previousRingerMode: NativeRingerMode | null;
  activeScheduleId: string | null;
};
