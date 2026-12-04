import { useCallback, useEffect, useState } from 'react';

import {
  addSchedule,
  getScheduleById,
  loadSchedules,
  patchSchedule,
  removeSchedule,
} from '@/stores/schedules-store';
import type { QuietSchedule, QuietScheduleInput, QuietScheduleUpdate } from '@/types/schedule';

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
    return created;
  }, []);

  const update = useCallback(async (id: string, patch: QuietScheduleUpdate) => {
    const patched = await patchSchedule(id, patch);
    if (patched) {
      setSchedules((current) => current.map((item) => (item.id === id ? patched : item)));
    }
    return patched;
  }, []);

  const remove = useCallback(async (id: string) => {
    const ok = await removeSchedule(id);
    if (ok) {
      setSchedules((current) => current.filter((item) => item.id !== id));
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
