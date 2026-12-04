/**
 * React state + CRUD for quiet schedules.
 * Loads from AsyncStorage on mount; create/update/remove also resync AlarmManager.
 */

import { useCallback, useEffect, useState } from 'react';

import { syncQuietAlarms } from '@/services/quiet-alarms';
import {
  addSchedule,
  getScheduleById,
  loadSchedules,
  patchSchedule,
  removeSchedule,
} from '@/stores/schedules-store';
import type { QuietSchedule, QuietScheduleInput, QuietScheduleUpdate } from '@/types/schedule';

async function rescheduleAlarms(): Promise<void> {
  try {
    await syncQuietAlarms();
  } catch {
    // Alarm sync is best-effort when the native module or exact-alarm permission is missing.
  }
}

/** Schedules list + CRUD; keeps AlarmManager in sync after mutations. */
export function useSchedules() {
  const [schedules, setSchedules] = useState<QuietSchedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      try {
        const next = await loadSchedules();
        if (!cancelled) {
          setSchedules(next);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load schedules');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  /** Reload schedules from storage. */
  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const next = await loadSchedules();
      setSchedules(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load schedules');
    } finally {
      setLoading(false);
    }
  }, []);

  const create = useCallback(async (input: QuietScheduleInput) => {
    const created = await addSchedule(input);
    setSchedules((current) => [...current, created]);
    await rescheduleAlarms();
    return created;
  }, []);

  const update = useCallback(async (id: string, patch: QuietScheduleUpdate) => {
    const patched = await patchSchedule(id, patch);
    if (patched) {
      setSchedules((current) => current.map((item) => (item.id === id ? patched : item)));
      await rescheduleAlarms();
    }
    return patched;
  }, []);

  const remove = useCallback(async (id: string) => {
    const ok = await removeSchedule(id);
    if (ok) {
      setSchedules((current) => current.filter((item) => item.id !== id));
      await rescheduleAlarms();
    }
    return ok;
  }, []);

  const getById = useCallback(async (id: string) => getScheduleById(id), []);

  return {
    schedules,
    loading,
    error,
    refresh,
    create,
    update,
    remove,
    getById,
  };
}
