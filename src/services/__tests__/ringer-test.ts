import { Platform } from 'react-native';

const mockRequireOptionalNativeModule = jest.fn();

jest.mock('expo', () => ({
  requireOptionalNativeModule: (...args: unknown[]) => mockRequireOptionalNativeModule(...args),
}));

type RingerModule = typeof import('@/services/ringer');

function loadRinger(): RingerModule {
  let mod: RingerModule | undefined;
  jest.isolateModules(() => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    mod = require('@/services/ringer') as RingerModule;
  });
  if (!mod) {
    throw new Error('Failed to load ringer module');
  }
  return mod;
}

describe('ringer wrapper', () => {
  const originalOs = Platform.OS;

  beforeEach(() => {
    mockRequireOptionalNativeModule.mockReset();
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'android' });
  });

  afterAll(() => {
    Object.defineProperty(Platform, 'OS', { configurable: true, value: originalOs });
  });

  test('isRingerMode / assertRingerMode validate modes', () => {
    const { assertRingerMode, isRingerMode, InvalidRingerModeError } = loadRinger();

    expect(isRingerMode('silent')).toBe(true);
    expect(isRingerMode('loud')).toBe(false);
    expect(assertRingerMode('vibrate')).toBe('vibrate');
    expect(() => assertRingerMode('loud')).toThrow(InvalidRingerModeError);
  });

  test('isRingerModuleAvailable is false off Android or when module missing', () => {
    mockRequireOptionalNativeModule.mockReturnValue(null);
    expect(loadRinger().isRingerModuleAvailable()).toBe(false);

    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'ios' });
    mockRequireOptionalNativeModule.mockReturnValue({
      getRingerMode: jest.fn(),
    });
    expect(loadRinger().isRingerModuleAvailable()).toBe(false);
  });

  test('get/set ringer and DND helpers delegate to the native module', async () => {
    const native = {
      getRingerMode: jest.fn(async () => 'vibrate'),
      setRingerMode: jest.fn(async (mode: string) => mode),
      checkDndAccess: jest.fn(async () => false),
      requestDndAccess: jest.fn(async () => undefined),
    };
    mockRequireOptionalNativeModule.mockReturnValue(native);

    const ringer = loadRinger();
    expect(ringer.isRingerModuleAvailable()).toBe(true);
    await expect(ringer.getRingerMode()).resolves.toBe('vibrate');
    await expect(ringer.setRingerMode('silent')).resolves.toBe('silent');
    expect(native.setRingerMode).toHaveBeenCalledWith('silent');

    await expect(ringer.checkDndAccess()).resolves.toBe(false);
    await ringer.requestDndAccess();
    expect(native.requestDndAccess).toHaveBeenCalled();

    native.checkDndAccess.mockResolvedValueOnce(false).mockResolvedValueOnce(true);
    await expect(ringer.ensureDndAccess()).resolves.toBe(true);
  });

  test('APIs throw RingerUnavailableError when the module is missing', async () => {
    mockRequireOptionalNativeModule.mockReturnValue(null);
    const { getRingerMode, RingerUnavailableError } = loadRinger();
    await expect(getRingerMode()).rejects.toBeInstanceOf(RingerUnavailableError);
  });
});
