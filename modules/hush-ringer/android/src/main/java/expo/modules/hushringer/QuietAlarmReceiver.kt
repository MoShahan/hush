package expo.modules.hushringer

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.util.Log

/**
 * Fires at exact quiet start/end times. Applies ringer in native so mute still works
 * when the JS runtime is not running, then rebuilds the next alarm plan from the snapshot.
 */
class QuietAlarmReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent?) {
    if (intent?.action != QuietAlarmScheduler.ACTION_QUIET_ALARM) {
      return
    }

    val scheduleId = intent.getStringExtra(QuietAlarmScheduler.EXTRA_SCHEDULE_ID)
    val targetMode = intent.getStringExtra(QuietAlarmScheduler.EXTRA_TARGET_MODE)

    try {
      QuietRingerApplier.applyTransition(context, scheduleId, targetMode)
    } catch (error: Exception) {
      Log.e(TAG, "Failed to apply quiet alarm transition", error)
    }

    try {
      // Advance past this fire so the rebuilt plan schedules the following occurrence.
      QuietAlarmScheduler.rescheduleFromSnapshot(context, System.currentTimeMillis() + 1_000L)
    } catch (error: Exception) {
      Log.e(TAG, "Failed to reschedule quiet alarms", error)
    }
  }

  companion object {
    private const val TAG = "HushQuietAlarm"
  }
}
