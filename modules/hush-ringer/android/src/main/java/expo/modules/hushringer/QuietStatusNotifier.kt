package expo.modules.hushringer

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat

/** Low-noise status alerts when quiet starts/ends (no sound or vibration spam). */
internal object QuietStatusNotifier {
  const val CHANNEL_ID = "quiet-status"
  private const val NOTIFICATION_ID = 5801

  fun ensureChannel(context: Context) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
      return
    }
    val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
    val existing = manager.getNotificationChannel(CHANNEL_ID)
    if (existing != null) {
      return
    }
    val channel =
      NotificationChannel(
        CHANNEL_ID,
        "Quiet status",
        NotificationManager.IMPORTANCE_LOW,
      ).apply {
        description = "Alerts when a quiet window starts or ends"
        setSound(null, null)
        enableVibration(false)
        vibrationPattern = longArrayOf(0L)
        setShowBadge(false)
      }
    manager.createNotificationChannel(channel)
  }

  fun notifyQuietStarted(context: Context, mode: String) {
    if (!QuietPrefs.shouldNotifyOnQuietChange(context)) {
      return
    }
    val body =
      when (mode) {
        "vibrate" -> "Hush put your phone on vibrate"
        else -> "Hush put your phone on silent"
      }
    show(context, body)
  }

  fun notifyQuietEnded(context: Context) {
    if (!QuietPrefs.shouldNotifyOnQuietChange(context)) {
      return
    }
    show(context, "Hush turned sound back on")
  }

  private fun show(context: Context, body: String) {
    ensureChannel(context)

    val launchIntent =
      context.packageManager.getLaunchIntentForPackage(context.packageName)?.apply {
        flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP
        putExtra("hush_open_home", true)
      }

    val contentIntent =
      if (launchIntent != null) {
        PendingIntent.getActivity(
          context,
          0,
          launchIntent,
          PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )
      } else {
        null
      }

    val notification =
      NotificationCompat.Builder(context, CHANNEL_ID)
        .setSmallIcon(context.applicationInfo.icon)
        .setContentTitle("Hush")
        .setContentText(body)
        .setStyle(NotificationCompat.BigTextStyle().bigText(body))
        .setPriority(NotificationCompat.PRIORITY_LOW)
        .setSilent(true)
        .setAutoCancel(true)
        .setContentIntent(contentIntent)
        .build()

    try {
      NotificationManagerCompat.from(context).notify(NOTIFICATION_ID, notification)
    } catch (_: SecurityException) {
      // POST_NOTIFICATIONS not granted — ignore.
    }
  }
}
