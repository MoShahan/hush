const mockIsRingerModuleAvailable = jest.fn();
const mockCheckDndAccess = jest.fn();
const mockGetRingerMode = jest.fn();
const mockSetRingerMode = jest.fn();
const mockLoadRuntimeState = jest.fn();
const mockPatchRuntimeState = jest.fn();
const mockLoadSettings = jest.fn();

const mockUpdateSchedulerRuntime = jest.fn();
const mockNotifyQuietStarted = jest.fn();
const mockNotifyQuietEnded = jest.fn();

jest.mock('@/services/ringer', () => ({
  isRingerModuleAvailable: () => mockIsRingerModuleAvailable(),
  checkDndAccess: (...args: unknown[]) => mockCheckDndAccess(...args),
  getRingerMode: (...args: unknown[]) => mockGetRingerMode(...args),
  setRingerMode: (...args: unknown[]) => mockSetRingerMode(...args),
  updateSchedulerRuntime: (...args: unknown[]) => mockUpdateSchedulerRuntime(...args),
}));

jest.mock('@/services/quiet-notifications', () => ({
  notifyQuietStarted: (...args: unknown[]) => mockNotifyQuietStarted(...args),
  notifyQuietEnded: (...args: unknown[]) => mockNotifyQuietEnded(...args),
}));

jest.mock('@/stores/settings-store', () => ({
  loadRuntimeState: (...args: unknown[]) => mockLoadRuntimeState(...args),
  patchRuntimeState: (...args: unknown[]) => mockPatchRuntimeState(...args),
  loadSettings: (...args: unknown[]) => mockLoadSettings(...args),
}));

type QuietSessionModule = typeof import('@/services/quiet-session');

function loadQuietSession(): QuietSessionModule {
  let mod: QuietSessionModule | undefined;
  jest.isolateModules(() => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    mod = require('@/services/quiet-session') as QuietSessionModule;
  });
  if (!mod) {
    throw new Error('Failed to load quiet-session');
  }
  return mod;
}

describe('quiet-session', () => {
  beforeEach(() => {
    mockIsRingerModuleAvailable.mockReset().mockReturnValue(true);
    mockCheckDndAccess.mockReset().mockResolvedValue(true);
    mockGetRingerMode.mockReset().mockResolvedValue('normal');
    mockSetRingerMode.mockReset().mockImplementation(async (mode: string) => mode);
    mockUpdateSchedulerRuntime.mockReset().mockResolvedValue(undefined);
    mockNotifyQuietStarted.mockReset().mockResolvedValue(undefined);
    mockNotifyQuietEnded.mockReset().mockResolvedValue(undefined);
    mockLoadRuntimeState.mockReset().mockResolvedValue({
      previousRingerMode: null,
      activeScheduleId: null,
    });
    mockPatchRuntimeState
      .mockReset()
      .mockImplementation(async (partial: Record<string, unknown>) => ({
        previousRingerMode: partial.previousRingerMode ?? null,
        activeScheduleId: partial.activeScheduleId ?? null,
      }));
    mockLoadSettings.mockReset().mockResolvedValue({ restorePreviousMode: true });
  });

  test('applyQuietMode persists current ringer then applies quiet mode', async () => {
    const { applyQuietMode } = loadQuietSession();
    const result = await applyQuietMode('sch_1', 'silent');

    expect(mockGetRingerMode).toHaveBeenCalled();
    expect(mockSetRingerMode).toHaveBeenCalledWith('silent');
    expect(mockPatchRuntimeState).toHaveBeenCalledWith({
      previousRingerMode: 'normal',
      activeScheduleId: 'sch_1',
    });
    expect(result).toEqual({
      applied: 'silent',
      previousRingerMode: 'normal',
      activeScheduleId: 'sch_1',
    });
    expect(mockNotifyQuietStarted).toHaveBeenCalledWith('silent');
  });

  test('applyQuietMode keeps original previousRingerMode when already quiet', async () => {
    mockLoadRuntimeState.mockResolvedValue({
      previousRingerMode: 'normal',
      activeScheduleId: 'sch_old',
    });
    mockGetRingerMode.mockResolvedValue('vibrate');

    const { applyQuietMode } = loadQuietSession();
    const result = await applyQuietMode('sch_2', 'silent');

    expect(result.previousRingerMode).toBe('normal');
    expect(mockPatchRuntimeState).toHaveBeenCalledWith({
      previousRingerMode: 'normal',
      activeScheduleId: 'sch_2',
    });
    expect(mockNotifyQuietStarted).not.toHaveBeenCalled();
  });

  test('applyQuietMode requires DND access', async () => {
    mockCheckDndAccess.mockResolvedValue(false);
    const { applyQuietMode, QuietSessionError } = loadQuietSession();

    await expect(applyQuietMode('sch_1', 'silent')).rejects.toBeInstanceOf(QuietSessionError);
    expect(mockSetRingerMode).not.toHaveBeenCalled();
  });

  test('endQuietMode restores previous ringer and clears runtime', async () => {
    mockLoadRuntimeState.mockResolvedValue({
      previousRingerMode: 'normal',
      activeScheduleId: 'sch_1',
    });

    const { endQuietMode } = loadQuietSession();
    const result = await endQuietMode();

    expect(mockSetRingerMode).toHaveBeenCalledWith('normal');
    expect(mockPatchRuntimeState).toHaveBeenCalledWith({
      previousRingerMode: null,
      activeScheduleId: null,
    });
    expect(result.restored).toBe('normal');
    expect(mockNotifyQuietEnded).toHaveBeenCalled();
  });

  test('endQuietMode skips restore when setting is off', async () => {
    mockLoadSettings.mockResolvedValue({ restorePreviousMode: false });
    mockLoadRuntimeState.mockResolvedValue({
      previousRingerMode: 'normal',
      activeScheduleId: 'sch_1',
    });

    const { endQuietMode } = loadQuietSession();
    const result = await endQuietMode();

    expect(mockSetRingerMode).not.toHaveBeenCalled();
    expect(result.restored).toBeNull();
  });
});
