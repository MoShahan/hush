package expo.modules.hushringer

import android.app.NotificationManager
import android.content.Context
import android.media.AudioManager
import android.os.Build
import android.util.Log

/** Applies quiet start/end ringer transitions from alarm or boot catch-up. */
internal object QuietRingerApplier {
  private const val TAG = "HushQuietRinger"

  fun applyTransition(
    context: Context,
    scheduleId: String?,
    targetMode: String?,
    notify: Boolean = true,
  ) {
    if (!hasDndAccess(context)) {
      Log.w(TAG, "Skipping quiet transition — DND access not granted")
      return
    }

    val audioManager = context.getSystemService(Context.AUDIO_SERVICE) as AudioManager
    val current = modeFromAudioManager(audioManager.ringerMode)
    val wasActive = QuietPrefs.getActiveScheduleId(context) != null

    if (targetMode != null) {
      if (!wasActive || QuietPrefs.getPreviousRinger(context) == null) {
        QuietPrefs.setPreviousRinger(context, current)
      }
      setRinger(audioManager, targetMode)
      QuietPrefs.setActiveScheduleId(context, scheduleId)
      if (notify && !wasActive) {
        QuietStatusNotifier.notifyQuietStarted(context, targetMode)
      }
      return
    }

    if (QuietPrefs.shouldRestorePrevious(context)) {
      val previous = QuietPrefs.getPreviousRinger(context)
      if (previous != null) {
        setRinger(audioManager, previous)
      }
    }
    QuietPrefs.setPreviousRinger(context, null)
    QuietPrefs.setActiveScheduleId(context, null)
    if (notify && wasActive) {
      QuietStatusNotifier.notifyQuietEnded(context)
    }
  }

  fun applyActiveWindowCatchUp(context: Context) {
    if (!QuietPrefs.isGlobalEnabled(context)) {
      return
    }
    val schedules = QuietPrefs.loadSchedules(context)
    val active =
      QuietScheduleEvaluator.resolveActiveQuietMode(schedules, System.currentTimeMillis())
        ?: return
    // Silent catch-up after reboot — avoid a notification storm on every boot.
    applyTransition(context, active.second.firstOrNull(), active.first, notify = false)
  }

  private fun hasDndAccess(context: Context): Boolean {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.M) return true
    val notificationManager =
      context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
    return notificationManager.isNotificationPolicyAccessGranted
  }

  private fun setRinger(audioManager: AudioManager, mode: String) {
    audioManager.ringerMode =
      when (mode) {
        "silent" -> AudioManager.RINGER_MODE_SILENT
        "vibrate" -> AudioManager.RINGER_MODE_VIBRATE
        else -> AudioManager.RINGER_MODE_NORMAL
      }
  }

  private fun modeFromAudioManager(mode: Int): String =
    when (mode) {
      AudioManager.RINGER_MODE_SILENT -> "silent"
      AudioManager.RINGER_MODE_VIBRATE -> "vibrate"
      else -> "normal"
    }
}
