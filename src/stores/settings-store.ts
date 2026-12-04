import AsyncStorage from '@react-native-async-storage/async-storage';

import { mergeAppSettings, mergeRuntimeState } from '@/services/settings';
import { STORAGE_KEYS } from '@/stores/keys';
import type { AppSettings, RuntimeState } from '@/types/settings';

export async function loadSettings(): Promise<AppSettings> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.settings);
  if (!raw) {
    return mergeAppSettings();
  }

  try {
    return mergeAppSettings(JSON.parse(raw) as Partial<AppSettings>);
  } catch {
    return mergeAppSettings();
  }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(mergeAppSettings(settings)));
}

export async function patchSettings(partial: Partial<AppSettings>): Promise<AppSettings> {
  const current = await loadSettings();
  const next = mergeAppSettings({ ...current, ...partial });
  await saveSettings(next);
  return next;
}

export async function loadRuntimeState(): Promise<RuntimeState> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.runtime);
  if (!raw) {
    return mergeRuntimeState();
  }

  try {
    return mergeRuntimeState(JSON.parse(raw) as Partial<RuntimeState>);
  } catch {
    return mergeRuntimeState();
  }
}

export async function saveRuntimeState(state: RuntimeState): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.runtime, JSON.stringify(mergeRuntimeState(state)));
}

export async function patchRuntimeState(partial: Partial<RuntimeState>): Promise<RuntimeState> {
  const current = await loadRuntimeState();
  const next = mergeRuntimeState({ ...current, ...partial });
  await saveRuntimeState(next);
  return next;
}
