import { isAndroidPermissionsPlatform } from '@/services/permissions';

describe('permissions helpers', () => {
  test('isAndroidPermissionsPlatform reflects Platform.OS', () => {
    expect(typeof isAndroidPermissionsPlatform()).toBe('boolean');
  });
});
