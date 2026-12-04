import type { QuietSchedule, QuietScheduleInput, QuietScheduleUpdate } from '@/types/schedule';

const MINUTES_PER_DAY = 24 * 60;

function createId(): string {
  return `sch_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function clampMinutes(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  const rounded = Math.round(value);
  return ((rounded % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
}

export function normalizeDays(days: number[]): number[] {
  const unique = [...new Set(days.filter((day) => day >= 0 && day <= 6))];
  return unique.sort((a, b) => a - b);
}

export function createQuietSchedule(input: QuietScheduleInput, now = Date.now()): QuietSchedule {
  return {
    id: createId(),
    name: input.name.trim() || 'Quiet time',
    startMinutes: clampMinutes(input.startMinutes),
    endMinutes: clampMinutes(input.endMinutes),
    days: normalizeDays(input.days),
    mode: input.mode,
    enabled: input.enabled ?? true,
    createdAt: now,
    updatedAt: now,
  };
}

export function updateQuietSchedule(
  schedule: QuietSchedule,
  update: QuietScheduleUpdate,
  now = Date.now()
): QuietSchedule {
  return {
    ...schedule,
    name: update.name !== undefined ? update.name.trim() || schedule.name : schedule.name,
    startMinutes:
      update.startMinutes !== undefined ? clampMinutes(update.startMinutes) : schedule.startMinutes,
    endMinutes:
      update.endMinutes !== undefined ? clampMinutes(update.endMinutes) : schedule.endMinutes,
    days: update.days !== undefined ? normalizeDays(update.days) : schedule.days,
    mode: update.mode ?? schedule.mode,
    enabled: update.enabled ?? schedule.enabled,
    updatedAt: now,
  };
}
