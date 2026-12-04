import { useCallback, useState } from 'react';

import { getScheduleEnableBlock } from '@/services/dnd-gate';
import { checkDndAccess, isRingerModuleAvailable, requestDndAccess } from '@/services/ringer';

export function useDndAccess() {
  const [loading, setLoading] = useState(true);
  const [granted, setGranted] = useState(false);
  const [unavailable, setUnavailable] = useState(!isRingerModuleAvailable());
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      if (!isRingerModuleAvailable()) {
        setUnavailable(true);
        setGranted(false);
        return;
      }
      setUnavailable(false);
      const block = await getScheduleEnableBlock();
      setGranted(block == null);
    } finally {
      setLoading(false);
    }
  }, []);

  const requestAccess = useCallback(async () => {
    setBusy(true);
    try {
      await requestDndAccess();
      const ok = await checkDndAccess();
      setGranted(ok);
      return ok;
    } catch {
      setGranted(false);
      return false;
    } finally {
      setBusy(false);
      await refresh();
    }
  }, [refresh]);

  return {
    loading,
    granted,
    unavailable,
    busy,
    refresh,
    requestAccess,
    /** True when enabling schedules should be blocked. */
    blocked: unavailable || !granted,
  };
}
