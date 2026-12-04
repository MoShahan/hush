/**
 * App settings state (global pause, notify toggle, theme, onboarding).
 * Resyncs exact alarms when global pause / restore / notify flags change.
 */

import { useCallback, useEffect, useState } from 'react';

import { syncQuietAlarms } from '@/services/quiet-alarms';
import { loadSettings, patchSettings } from '@/stores/settings-store';
import { DEFAULT_APP_SETTINGS, type AppSettings } from '@/types/settings';

/** Settings state + patch helper; resyncs alarms when quiet-related flags change. */
export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_APP_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      try {
        const next = await loadSettings();
        if (!cancelled) {
          setSettings(next);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load settings');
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
      const next = await loadSettings();
      setSettings(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load settings');
    } finally {
      setLoading(false);
    }
  }, []);

  const update = useCallback(async (partial: Partial<AppSettings>) => {
    const next = await patchSettings(partial);
    setSettings(next);
    if (
      partial.globalEnabled !== undefined ||
      partial.restorePreviousMode !== undefined ||
      partial.notifyOnQuietChange !== undefined
    ) {
      try {
        await syncQuietAlarms();
      } catch {
        // Best-effort — global pause still persists even if alarms fail to sync.
      }
    }
    return next;
  }, []);

  return {
    settings,
    loading,
    error,
    refresh,
    update,
  };
}
