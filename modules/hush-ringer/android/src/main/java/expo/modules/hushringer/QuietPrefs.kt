package expo.modules.hushringer

import android.content.Context
import android.content.SharedPreferences
import org.json.JSONArray
import org.json.JSONObject

/** SharedPreferences mirror of the quiet alarm plan + schedule snapshot for boot / fire. */
internal object QuietPrefs {
  private const val PREFS = "hush_quiet_scheduler"
  private const val KEY_ALARMS = "alarms_json"
  private const val KEY_SCHEDULES = "schedules_json"
  private const val KEY_GLOBAL_ENABLED = "global_enabled"
  private const val KEY_RESTORE_PREVIOUS = "restore_previous"
  private const val KEY_NOTIFY_ON_QUIET_CHANGE = "notify_on_quiet_change"
  private const val KEY_PREVIOUS_RINGER = "previous_ringer"
  private const val KEY_ACTIVE_SCHEDULE_ID = "active_schedule_id"

  data class AlarmSpec(
    val requestCode: Int,
    val triggerAtMillis: Long,
    val kind: String,
    val scheduleId: String,
    /** "silent" | "vibrate" | null (restore previous when window ends) */
    val targetMode: String?,
  )

  data class ScheduleSpec(
    val id: String,
    val startMinutes: Int,
    val endMinutes: Int,
    val days: List<Int>,
    val mode: String,
    val enabled: Boolean,
  )

  private fun prefs(context: Context): SharedPreferences =
    context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

  fun saveAlarms(context: Context, alarms: List<AlarmSpec>) {
    val array = JSONArray()
    for (alarm in alarms) {
      array.put(
        JSONObject()
          .put("requestCode", alarm.requestCode)
          .put("triggerAtMillis", alarm.triggerAtMillis)
          .put("kind", alarm.kind)
          .put("scheduleId", alarm.scheduleId)
          .put("targetMode", alarm.targetMode),
      )
    }
    prefs(context).edit().putString(KEY_ALARMS, array.toString()).apply()
  }

  fun loadAlarms(context: Context): List<AlarmSpec> {
    val raw = prefs(context).getString(KEY_ALARMS, null) ?: return emptyList()
    return try {
      val array = JSONArray(raw)
      buildList {
        for (i in 0 until array.length()) {
          val obj = array.getJSONObject(i)
          add(
            AlarmSpec(
              requestCode = obj.getInt("requestCode"),
              triggerAtMillis = obj.getLong("triggerAtMillis"),
              kind = obj.getString("kind"),
              scheduleId = obj.getString("scheduleId"),
              targetMode =
                if (!obj.has("targetMode") || obj.isNull("targetMode")) {
                  null
                } else {
                  obj.getString("targetMode")
                },
            ),
          )
        }
      }
    } catch (_: Exception) {
      emptyList()
    }
  }

  fun saveSchedulesJson(context: Context, schedulesJson: String) {
    prefs(context).edit().putString(KEY_SCHEDULES, schedulesJson).apply()
  }

  fun loadSchedules(context: Context): List<ScheduleSpec> {
    val raw = prefs(context).getString(KEY_SCHEDULES, null) ?: return emptyList()
    return try {
      val array = JSONArray(raw)
      buildList {
        for (i in 0 until array.length()) {
          val obj = array.getJSONObject(i)
          val daysJson = obj.optJSONArray("days") ?: JSONArray()
          val days = buildList {
            for (d in 0 until daysJson.length()) {
              add(daysJson.getInt(d))
            }
          }
          add(
            ScheduleSpec(
              id = obj.getString("id"),
              startMinutes = obj.getInt("startMinutes"),
              endMinutes = obj.getInt("endMinutes"),
              days = days,
              mode = obj.getString("mode"),
              enabled = obj.optBoolean("enabled", true),
            ),
          )
        }
      }
    } catch (_: Exception) {
      emptyList()
    }
  }

  fun setGlobalEnabled(context: Context, enabled: Boolean) {
    prefs(context).edit().putBoolean(KEY_GLOBAL_ENABLED, enabled).apply()
  }

  fun isGlobalEnabled(context: Context): Boolean =
    prefs(context).getBoolean(KEY_GLOBAL_ENABLED, true)

  fun setRestorePrevious(context: Context, restore: Boolean) {
    prefs(context).edit().putBoolean(KEY_RESTORE_PREVIOUS, restore).apply()
  }

  fun shouldRestorePrevious(context: Context): Boolean =
    prefs(context).getBoolean(KEY_RESTORE_PREVIOUS, true)

  fun setNotifyOnQuietChange(context: Context, notify: Boolean) {
    prefs(context).edit().putBoolean(KEY_NOTIFY_ON_QUIET_CHANGE, notify).apply()
  }

  fun shouldNotifyOnQuietChange(context: Context): Boolean =
    prefs(context).getBoolean(KEY_NOTIFY_ON_QUIET_CHANGE, true)

  fun setPreviousRinger(context: Context, mode: String?) {
    prefs(context).edit().putString(KEY_PREVIOUS_RINGER, mode).apply()
  }

  fun getPreviousRinger(context: Context): String? =
    prefs(context).getString(KEY_PREVIOUS_RINGER, null)

  fun setActiveScheduleId(context: Context, id: String?) {
    prefs(context).edit().putString(KEY_ACTIVE_SCHEDULE_ID, id).apply()
  }

  fun getActiveScheduleId(context: Context): String? =
    prefs(context).getString(KEY_ACTIVE_SCHEDULE_ID, null)
}
