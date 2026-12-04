const mockIsRingerModuleAvailable = jest.fn();
const mockCheckDndAccess = jest.fn();

jest.mock('@/services/ringer', () => ({
  isRingerModuleAvailable: () => mockIsRingerModuleAvailable(),
  checkDndAccess: (...args: unknown[]) => mockCheckDndAccess(...args),
  requestDndAccess: jest.fn(),
  RingerUnavailableError: class RingerUnavailableError extends Error {
    constructor(message?: string) {
      super(message);
      this.name = 'RingerUnavailableError';
    }
  },
}));

type DndGateModule = typeof import('@/services/dnd-gate');

function loadDndGate(): DndGateModule {
  let mod: DndGateModule | undefined;
  jest.isolateModules(() => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    mod = require('@/services/dnd-gate') as DndGateModule;
  });
  if (!mod) {
    throw new Error('Failed to load dnd-gate');
  }
  return mod;
}

describe('dnd-gate', () => {
  beforeEach(() => {
    mockIsRingerModuleAvailable.mockReset().mockReturnValue(true);
    mockCheckDndAccess.mockReset().mockResolvedValue(true);
  });

  test('getScheduleEnableBlock returns null when DND is granted', async () => {
    const { getScheduleEnableBlock } = loadDndGate();
    await expect(getScheduleEnableBlock()).resolves.toBeNull();
  });

  test('getScheduleEnableBlock returns dnd when access is missing', async () => {
    mockCheckDndAccess.mockResolvedValue(false);
    const { getScheduleEnableBlock } = loadDndGate();
    await expect(getScheduleEnableBlock()).resolves.toBe('dnd');
  });

  test('getScheduleEnableBlock returns unavailable when module is missing', async () => {
    mockIsRingerModuleAvailable.mockReturnValue(false);
    const { getScheduleEnableBlock } = loadDndGate();
    await expect(getScheduleEnableBlock()).resolves.toBe('unavailable');
  });
});
