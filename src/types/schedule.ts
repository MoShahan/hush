export type QuietMode = 'silent' | 'vibrate';

export type QuietSchedule = {
  id: string;
  name: string;
  /** Minutes from midnight, 0-1439 (e.g. 9:00 → 540). */
  startMinutes: number;
  /** Minutes from midnight, 0-1439 (e.g. 18:00 → 1080). */
  endMinutes: number;
  /** 0 = Sunday … 6 = Saturday. */
  days: number[];
  mode: QuietMode;
  enabled: boolean;
  createdAt: number;
  updatedAt: number;
};

export type RingerMode = 'normal' | QuietMode;

/** Fields required to create a schedule (id/timestamps assigned by store). */
export type QuietScheduleInput = {
  name: string;
  startMinutes: number;
  endMinutes: number;
  days: number[];
  mode: QuietMode;
  enabled?: boolean;
};

export type QuietScheduleUpdate = Partial<QuietScheduleInput> & {
  enabled?: boolean;
};
