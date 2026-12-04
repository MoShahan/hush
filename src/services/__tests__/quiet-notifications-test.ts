jest.mock('@react-native-async-storage/async-storage', () =>
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  scheduleNotificationAsync: jest.fn(async () => 'id'),
}));

type QuietNotificationsModule = typeof import('@/services/quiet-notifications');

function loadQuietNotifications(): QuietNotificationsModule {
  let mod: QuietNotificationsModule | undefined;
  jest.isolateModules(() => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    mod = require('@/services/quiet-notifications') as QuietNotificationsModule;
  });
  if (!mod) {
    throw new Error('Failed to load quiet-notifications');
  }
  return mod;
}

describe('quiet notification copy', () => {
  test('start copy mentions silent or vibrate', () => {
    const { quietStartedBody } = loadQuietNotifications();
    expect(quietStartedBody('silent')).toBe('Hush put your phone on silent');
    expect(quietStartedBody('vibrate')).toBe('Hush put your phone on vibrate');
  });

  test('end copy restores sound messaging', () => {
    const { quietEndedBody } = loadQuietNotifications();
    expect(quietEndedBody()).toBe('Hush turned sound back on');
  });
});

describe('shouldOpenHomeFromNotificationResponse', () => {
  test('opens Home for hush status payloads and empty data', () => {
    const { shouldOpenHomeFromNotificationResponse } = loadQuietNotifications();
    expect(shouldOpenHomeFromNotificationResponse(undefined)).toBe(true);
    expect(shouldOpenHomeFromNotificationResponse({})).toBe(true);
    expect(shouldOpenHomeFromNotificationResponse({ hushOpen: 'home' })).toBe(true);
  });

  test('ignores unrelated payloads', () => {
    const { shouldOpenHomeFromNotificationResponse } = loadQuietNotifications();
    expect(shouldOpenHomeFromNotificationResponse({ hushOpen: 'settings' })).toBe(false);
  });
});
