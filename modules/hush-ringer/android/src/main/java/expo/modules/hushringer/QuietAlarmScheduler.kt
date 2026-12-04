package expo.modules.hushringer

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build

/** AlarmManager helpers for exact quiet start/end fires. */
internal object QuietAlarmScheduler {
  const val ACTION_QUIET_ALARM = "expo.modules.hushringer.QUIET_ALARM"
  const val EXTRA_REQUEST_CODE = "requestCode"
  const val EXTRA_KIND = "kind"
  const val EXTRA_SCHEDULE_ID = "scheduleId"
  const val EXTRA_TARGET_MODE = "targetMode"

  fun replaceAll(context: Context, alarms: List<QuietPrefs.AlarmSpec>) {
    val existing = QuietPrefs.loadAlarms(context)
    for (alarm in existing) {
      cancel(context, alarm.requestCode)
    }

    QuietPrefs.saveAlarms(context, alarms)

    val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
    for (alarm in alarms) {
      schedule(context, alarmManager, alarm)
    }
  }

  fun cancelAll(context: Context) {
    val existing = QuietPrefs.loadAlarms(context)
    for (alarm in existing) {
      cancel(context, alarm.requestCode)
    }
    QuietPrefs.saveAlarms(context, emptyList())
  }

  fun rescheduleFromSnapshot(context: Context, nowMillis: Long = System.currentTimeMillis()) {
    val schedules = QuietPrefs.loadSchedules(context)
    val globalEnabled = QuietPrefs.isGlobalEnabled(context)
    val plan = QuietScheduleEvaluator.buildAlarmPlan(schedules, globalEnabled, nowMillis)
    replaceAll(context, plan)
  }

  private fun schedule(
    context: Context,
    alarmManager: AlarmManager,
    alarm: QuietPrefs.AlarmSpec,
  ) {
    val pending = pendingIntent(context, alarm)
    val triggerAt = alarm.triggerAtMillis
    try {
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
        alarmManager.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, pending)
      } else {
        @Suppress("DEPRECATION")
        alarmManager.setExact(AlarmManager.RTC_WAKEUP, triggerAt, pending)
      }
    } catch (_: SecurityException) {
      // Exact alarms denied — best-effort inexact fallback.
      alarmManager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, pending)
    }
  }

  private fun cancel(context: Context, requestCode: Int) {
    val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
    val intent = Intent(context, QuietAlarmReceiver::class.java).apply {
      action = ACTION_QUIET_ALARM
    }
    val pending = PendingIntent.getBroadcast(
      context,
      requestCode,
      intent,
      PendingIntent.FLAG_NO_CREATE or PendingIntent.FLAG_IMMUTABLE,
    )
    if (pending != null) {
      alarmManager.cancel(pending)
      pending.cancel()
    }
  }

  private fun pendingIntent(context: Context, alarm: QuietPrefs.AlarmSpec): PendingIntent {
    val intent = Intent(context, QuietAlarmReceiver::class.java).apply {
      action = ACTION_QUIET_ALARM
      putExtra(EXTRA_REQUEST_CODE, alarm.requestCode)
      putExtra(EXTRA_KIND, alarm.kind)
      putExtra(EXTRA_SCHEDULE_ID, alarm.scheduleId)
      putExtra(EXTRA_TARGET_MODE, alarm.targetMode)
    }
    return PendingIntent.getBroadcast(
      context,
      alarm.requestCode,
      intent,
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
    )
  }
}
