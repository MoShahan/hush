const { AndroidConfig, createRunOncePlugin } = require('expo/config-plugins');

/**
 * Ensures Android permissions required for ringer / DND / exact quiet scheduling.
 * CNG-safe — never hand-edit android/.
 */
const withHushRinger = (config) => {
  return AndroidConfig.Permissions.withPermissions(config, [
    'android.permission.ACCESS_NOTIFICATION_POLICY',
    'android.permission.SCHEDULE_EXACT_ALARM',
    'android.permission.POST_NOTIFICATIONS',
    'android.permission.RECEIVE_BOOT_COMPLETED',
    'android.permission.VIBRATE',
  ]);
};

module.exports = createRunOncePlugin(withHushRinger, 'hush-ringer', '0.1.0');
