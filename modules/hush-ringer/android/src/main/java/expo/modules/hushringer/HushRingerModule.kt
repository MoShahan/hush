package expo.modules.hushringer

import android.app.AlarmManager
import android.app.NotificationManager
import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.media.AudioManager
import android.net.Uri
import android.os.Build
import android.provider.Settings
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class InvalidRingerModeException(mode: String) :
  CodedException("Invalid ringer mode: $mode. Expected normal, vibrate, or silent.")

class HushRingerModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  private val audioManager: AudioManager
    get() = context.getSystemService(Context.AUDIO_SERVICE) as AudioManager

  private val notificationManager: NotificationManager
    get() = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

  private val alarmManager: AlarmManager
    get() = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager

  override fun definition() = ModuleDefinition {
    Name("HushRinger")

    AsyncFunction("getRingerMode") {
      modeFromAudioManager(audioManager.ringerMode)
    }

    AsyncFunction("setRingerMode") { mode: String ->
      val ringerMode = when (mode) {
        "normal" -> AudioManager.RINGER_MODE_NORMAL
        "vibrate" -> AudioManager.RINGER_MODE_VIBRATE
        "silent" -> AudioManager.RINGER_MODE_SILENT
        else -> throw InvalidRingerModeException(mode)
      }

      audioManager.ringerMode = ringerMode
      modeFromAudioManager(audioManager.ringerMode)
    }

    AsyncFunction("checkDndAccess") {
      if (Build.VERSION.SDK_INT < Build.VERSION_CODES.M) {
        true
      } else {
        notificationManager.isNotificationPolicyAccessGranted
      }
    }

    AsyncFunction("requestDndAccess") {
      openDndAccessSettings()
    }

    AsyncFunction("canScheduleExactAlarms") {
      if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) {
        true
      } else {
        alarmManager.canScheduleExactAlarms()
      }
    }

    AsyncFunction("replaceExactAlarms") { alarms: List<Map<String, Any?>>, meta: Map<String, Any?> ->
      val schedulesJson = meta["schedulesJson"] as? String ?: "[]"
      val globalEnabled = meta["globalEnabled"] as? Boolean ?: true
      val restorePreviousMode = meta["restorePreviousMode"] as? Boolean ?: true
      val notifyOnQuietChange = meta["notifyOnQuietChange"] as? Boolean ?: true

      QuietPrefs.saveSchedulesJson(context, schedulesJson)
      QuietPrefs.setGlobalEnabled(context, globalEnabled)
      QuietPrefs.setRestorePrevious(context, restorePreviousMode)
      QuietPrefs.setNotifyOnQuietChange(context, notifyOnQuietChange)
      QuietStatusNotifier.ensureChannel(context)

      val parsed = alarms.mapNotNull { row -> parseAlarmSpec(row) }
      QuietAlarmScheduler.replaceAll(context, parsed)
      parsed.size
    }

    AsyncFunction("cancelAllExactAlarms") {
      QuietAlarmScheduler.cancelAll(context)
    }

    AsyncFunction("rescheduleExactAlarmsFromSnapshot") {
      QuietAlarmScheduler.rescheduleFromSnapshot(context)
      QuietPrefs.loadAlarms(context).size
    }

    AsyncFunction("updateSchedulerRuntime") { state: Map<String, Any?> ->
      val previous = state["previousRingerMode"] as? String
      val activeId = state["activeScheduleId"] as? String
      QuietPrefs.setPreviousRinger(context, previous)
      QuietPrefs.setActiveScheduleId(context, activeId)
    }

    AsyncFunction("getSchedulerRuntime") {
      mapOf(
        "previousRingerMode" to QuietPrefs.getPreviousRinger(context),
        "activeScheduleId" to QuietPrefs.getActiveScheduleId(context),
      )
    }
  }

  private fun parseAlarmSpec(row: Map<String, Any?>): QuietPrefs.AlarmSpec? {
    val requestCode = (row["requestCode"] as? Number)?.toInt() ?: return null
    val triggerAtMillis = (row["triggerAtMillis"] as? Number)?.toLong() ?: return null
    val kind = row["kind"] as? String ?: return null
    val scheduleId = row["scheduleId"] as? String ?: return null
    val targetMode = row["targetMode"] as? String
    return QuietPrefs.AlarmSpec(
      requestCode = requestCode,
      triggerAtMillis = triggerAtMillis,
      kind = kind,
      scheduleId = scheduleId,
      targetMode = targetMode,
    )
  }

  private fun modeFromAudioManager(mode: Int): String =
    when (mode) {
      AudioManager.RINGER_MODE_SILENT -> "silent"
      AudioManager.RINGER_MODE_VIBRATE -> "vibrate"
      else -> "normal"
    }

  private fun openDndAccessSettings() {
    val packageUri = Uri.parse("package:${context.packageName}")
    val detailIntent =
      Intent(Settings.ACTION_NOTIFICATION_POLICY_ACCESS_DETAIL_SETTINGS).apply {
        data = packageUri
        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      }

    try {
      context.startActivity(detailIntent)
    } catch (_: ActivityNotFoundException) {
      val listIntent =
        Intent(Settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS).apply {
          addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
      context.startActivity(listIntent)
    }
  }
}
