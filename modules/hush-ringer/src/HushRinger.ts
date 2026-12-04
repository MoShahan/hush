import { NativeModule, requireNativeModule } from 'expo';

import type {
  NativeAlarmReplaceMeta,
  NativeExactAlarm,
  NativeRingerMode,
  NativeSchedulerRuntime,
} from './HushRinger.types';

declare class HushRingerModule extends NativeModule {
  getRingerMode(): Promise<NativeRingerMode>;
  setRingerMode(mode: NativeRingerMode): Promise<NativeRingerMode>;
  checkDndAccess(): Promise<boolean>;
  requestDndAccess(): Promise<void>;
  canScheduleExactAlarms(): Promise<boolean>;
  replaceExactAlarms(alarms: NativeExactAlarm[], meta: NativeAlarmReplaceMeta): Promise<number>;
  cancelAllExactAlarms(): Promise<void>;
  rescheduleExactAlarmsFromSnapshot(): Promise<number>;
  updateSchedulerRuntime(state: NativeSchedulerRuntime): Promise<void>;
  getSchedulerRuntime(): Promise<NativeSchedulerRuntime>;
}

export default requireNativeModule<HushRingerModule>('HushRinger');
