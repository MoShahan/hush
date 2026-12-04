package expo.modules.hushringer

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
