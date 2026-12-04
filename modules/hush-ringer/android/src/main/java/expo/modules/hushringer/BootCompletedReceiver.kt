package expo.modules.hushringer

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.util.Log

/** Re-registers exact quiet alarms after device reboot and corrects ringer if needed. */
class BootCompletedReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent?) {
    if (intent?.action != Intent.ACTION_BOOT_COMPLETED) {
      return
    }

    try {
      QuietAlarmScheduler.rescheduleFromSnapshot(context)
      QuietRingerApplier.applyActiveWindowCatchUp(context)
    } catch (error: Exception) {
      Log.e(TAG, "Failed to reschedule quiet alarms after boot", error)
    }
  }

  companion object {
    private const val TAG = "HushBootReceiver"
  }
}
