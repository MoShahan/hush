const mockIsRingerModuleAvailable = jest.fn();
const mockReplaceExactAlarms = jest.fn();
const mockGetRingerMode = jest.fn();
const mockSetRingerMode = jest.fn();
const mockGetSchedulerRuntime = jest.fn();
const mockLoadSchedules = jest.fn();
const mockLoadSettings = jest.fn();
const mockLoadRuntimeState = jest.fn();
const mockPatchRuntimeState = jest.fn();
const mockApplyQuietMode = jest.fn();
const mockEndQuietMode = jest.fn();

jest.mock('@/services/ringer', () => ({
  isRingerModuleAvailable: () => mockIsRingerModuleAvailable(),
  replaceExactAlarms: (...args: unknown[]) => mockReplaceExactAlarms(...args),
  getRingerMode: (...args: unknown[]) => mockGetRingerMode(...args),
  setRingerMode: (...args: unknown[]) => mockSetRingerMode(...args),
  getSchedulerRuntime: (...args: unknown[]) => mockGetSchedulerRuntime(...args),
}));

jest.mock('@/stores/schedules-store', () => ({
  loadSchedules: (...args: unknown[]) => mockLoadSchedules(...args),
}));

jest.mock('@/stores/settings-store', () => ({
  loadSettings: (...args: unknown[]) => mockLoadSettings(...args),
  loadRuntimeState: (...args: unknown[]) => mockLoadRuntimeState(...args),
  patchRuntimeState: (...args: unknown[]) => mockPatchRuntimeState(...args),
}));

jest.mock('@/services/quiet-session', () => ({
  applyQuietMode: (...args: unknown[]) => mockApplyQuietMode(...args),
  endQuietMode: (...args: unknown[]) => mockEndQuietMode(...args),
}));

type QuietAlarmsModule = typeof import('@/services/quiet-alarms');

function loadQuietAlarms(): QuietAlarmsModule {
  let mod: QuietAlarmsModule | undefined;
  jest.isolateModules(() => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    mod = require('@/services/quiet-alarms') as QuietAlarmsModule;
  });
  if (!mod) {
    throw new Error('Failed to load quiet-alarms');
  }
  return mod;
}

const workSchedule = {
  id: 'work',
  name: 'Work',
  startMinutes: 9 * 60,
  endMinutes: 17 * 60,
  days: [1],
  mode: 'silent' as const,
  enabled: true,
  createdAt: 0,
  updatedAt: 0,
};

describe('quiet-alarms', () => {
  beforeEach(() => {
    mockIsRingerModuleAvailable.mockReset().mockReturnValue(true);
    mockReplaceExactAlarms.mockReset().mockResolvedValue(2);
    mockGetRingerMode.mockReset().mockResolvedValue('normal');
    mockSetRingerMode.mockReset().mockImplementation(async (mode: string) => mode);
    mockGetSchedulerRuntime.mockReset().mockResolvedValue(null);
    mockLoadSchedules.mockReset().mockResolvedValue([workSchedule]);
    mockLoadSettings.mockReset().mockResolvedValue({
      globalEnabled: true,
      restorePreviousMode: true,
      notifyOnQuietChange: true,
      theme: 'system',
      onboardingCompleted: true,
    });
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
    mockApplyQuietMode.mockReset().mockResolvedValue({
      applied: 'silent',
      previousRingerMode: 'normal',
      activeScheduleId: 'work',
    });
    mockEndQuietMode.mockReset().mockResolvedValue({
      restored: 'normal',
      runtime: { previousRingerMode: null, activeScheduleId: null },
    });
  });

  test('syncQuietAlarms skips when native module is missing', async () => {
    mockIsRingerModuleAvailable.mockReturnValue(false);
    const { syncQuietAlarms } = loadQuietAlarms();
    await expect(syncQuietAlarms(new Date('2026-03-09T08:00:00'))).resolves.toEqual({
      scheduled: 0,
      skipped: true,
    });
    expect(mockReplaceExactAlarms).not.toHaveBeenCalled();
  });

  test('syncQuietAlarms clears alarms when globally paused', async () => {
    mockLoadSettings.mockResolvedValue({
      globalEnabled: false,
      restorePreviousMode: true,
      notifyOnQuietChange: true,
      theme: 'system',
      onboardingCompleted: true,
    });
    const { syncQuietAlarms } = loadQuietAlarms();
    await expect(syncQuietAlarms(new Date('2026-03-09T08:00:00'))).resolves.toEqual({
      scheduled: 0,
      skipped: false,
    });
    expect(mockReplaceExactAlarms).toHaveBeenCalledWith(
      [],
      expect.objectContaining({ globalEnabled: false, notifyOnQuietChange: true })
    );
  });

  test('syncQuietAlarms replaces AlarmManager registrations from the plan', async () => {
    const { syncQuietAlarms } = loadQuietAlarms();
    const result = await syncQuietAlarms(new Date('2026-03-09T08:00:00'));
    expect(result.scheduled).toBe(2);
    expect(mockReplaceExactAlarms).toHaveBeenCalledTimes(1);
    const [alarms, meta] = mockReplaceExactAlarms.mock.calls[0] as [
      { kind: string }[],
      { globalEnabled: boolean; restorePreviousMode: boolean; schedulesJson: string },
    ];
    expect(alarms).toHaveLength(2);
    expect(meta.globalEnabled).toBe(true);
    expect(meta.restorePreviousMode).toBe(true);
    expect(JSON.parse(meta.schedulesJson)).toHaveLength(1);
  });

  test('reconcileQuietSession applies quiet mode when inside an active window', async () => {
    const { reconcileQuietSession } = loadQuietAlarms();
    await reconcileQuietSession(new Date('2026-03-09T10:00:00'));
    expect(mockApplyQuietMode).toHaveBeenCalledWith('work', 'silent', { notify: false });
    expect(mockReplaceExactAlarms).toHaveBeenCalled();
  });

  test('reconcileQuietSession ends quiet mode when outside any window', async () => {
    mockLoadRuntimeState.mockResolvedValue({
      previousRingerMode: 'normal',
      activeScheduleId: 'work',
    });
    const { reconcileQuietSession } = loadQuietAlarms();
    await reconcileQuietSession(new Date('2026-03-09T20:00:00'));
    expect(mockEndQuietMode).toHaveBeenCalledWith({ notify: false });
  });
});
