import AsyncStorage from '@react-native-async-storage/async-storage';

import { createQuietSchedule, updateQuietSchedule } from '@/services/schedule-factory';
import { STORAGE_KEYS } from '@/stores/keys';
import type { QuietSchedule, QuietScheduleInput, QuietScheduleUpdate } from '@/types/schedule';

async function readRaw(): Promise<QuietSchedule[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.schedules);
  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as QuietSchedule[]) : [];
  } catch {
    return [];
  }
}

async function writeAll(schedules: QuietSchedule[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.schedules, JSON.stringify(schedules));
}

export async function loadSchedules(): Promise<QuietSchedule[]> {
  return readRaw();
}

export async function saveSchedules(schedules: QuietSchedule[]): Promise<void> {
  await writeAll(schedules);
}

/** Delete every saved schedule. */
export async function clearAllSchedules(): Promise<void> {
  await writeAll([]);
}

export async function addSchedule(input: QuietScheduleInput): Promise<QuietSchedule> {
  const schedules = await readRaw();
  const next = createQuietSchedule(input);
  await writeAll([...schedules, next]);
  return next;
}

export async function patchSchedule(
  id: string,
  update: QuietScheduleUpdate
): Promise<QuietSchedule | null> {
  const schedules = await readRaw();
  const index = schedules.findIndex((schedule) => schedule.id === id);
  if (index < 0) {
    return null;
  }

  const existing = schedules[index];
  if (!existing) {
    return null;
  }

  const updated = updateQuietSchedule(existing, update);
  const next = [...schedules];
  next[index] = updated;
  await writeAll(next);
  return updated;
}

export async function removeSchedule(id: string): Promise<boolean> {
  const schedules = await readRaw();
  const next = schedules.filter((schedule) => schedule.id !== id);
  if (next.length === schedules.length) {
    return false;
  }
  await writeAll(next);
  return true;
}

export async function getScheduleById(id: string): Promise<QuietSchedule | null> {
  const schedules = await readRaw();
  return schedules.find((schedule) => schedule.id === id) ?? null;
}
