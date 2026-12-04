import type {
  NativeAlarmReplaceMeta,
  NativeExactAlarm,
  NativeRingerMode,
  NativeSchedulerRuntime,
} from './HushRinger.types';

const unsupported = async (): Promise<never> => {
  throw new Error('HushRinger is Android-only. Use a development build on Android.');
};

const HushRinger = {
  getRingerMode: async (): Promise<NativeRingerMode> => 'normal',
  setRingerMode: unsupported,
  checkDndAccess: async () => false,
  requestDndAccess: async () => {
    // no-op on web
  },
  canScheduleExactAlarms: async () => false,
  replaceExactAlarms: async (_alarms: NativeExactAlarm[], _meta: NativeAlarmReplaceMeta) => 0,
  cancelAllExactAlarms: async () => {
    // no-op on web
  },
  rescheduleExactAlarmsFromSnapshot: async () => 0,
  updateSchedulerRuntime: async (_state: NativeSchedulerRuntime) => {
    // no-op on web
  },
  getSchedulerRuntime: async (): Promise<NativeSchedulerRuntime> => ({
    previousRingerMode: null,
    activeScheduleId: null,
  }),
};

export default HushRinger;
