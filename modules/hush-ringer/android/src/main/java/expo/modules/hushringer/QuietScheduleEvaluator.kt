package expo.modules.hushringer

import java.util.Calendar

/**
 * Kotlin mirror of JS schedule math for boot/fire reschedule when the JS runtime is not alive.
 * Keep behavior aligned with `src/services/schedule.ts` / `alarm-plan.ts`.
 */
internal object QuietScheduleEvaluator {
  private val quietRank = mapOf(
    "normal" to 0,
    "vibrate" to 1,
    "silent" to 2,
  )

  fun isOvernight(startMinutes: Int, endMinutes: Int): Boolean = endMinutes <= startMinutes

  fun isWithinTimeRange(minuteOfDay: Int, startMinutes: Int, endMinutes: Int): Boolean {
    return if (isOvernight(startMinutes, endMinutes)) {
      minuteOfDay >= startMinutes || minuteOfDay < endMinutes
    } else {
      minuteOfDay >= startMinutes && minuteOfDay < endMinutes
    }
  }

  fun isScheduleActiveAt(schedule: QuietPrefs.ScheduleSpec, atMillis: Long): Boolean {
    if (!schedule.enabled) return false

    val cal = calendar(atMillis)
    val weekday = cal.get(Calendar.DAY_OF_WEEK) - 1 // 0=Sun … 6=Sat
    val minuteOfDay = cal.get(Calendar.HOUR_OF_DAY) * 60 + cal.get(Calendar.MINUTE)

    if (!schedule.days.contains(weekday)) {
      if (!isOvernight(schedule.startMinutes, schedule.endMinutes)) {
        return false
      }
      val previousDay = (weekday + 6) % 7
      if (!schedule.days.contains(previousDay)) {
        return false
      }
      return minuteOfDay < schedule.endMinutes
    }

    return isWithinTimeRange(minuteOfDay, schedule.startMinutes, schedule.endMinutes)
  }

  fun resolveActiveQuietMode(
    schedules: List<QuietPrefs.ScheduleSpec>,
    atMillis: Long,
  ): Pair<String, List<String>>? {
    val active = schedules.filter { isScheduleActiveAt(it, atMillis) }
    if (active.isEmpty()) return null

    val mode = active
      .map { it.mode }
      .maxByOrNull { quietRank[it] ?: 0 }
      ?: return null

    val ids = active.filter { it.mode == mode }.map { it.id }
    return mode to ids
  }

  fun getNextOccurrenceMillis(
    schedule: QuietPrefs.ScheduleSpec,
    fromMillis: Long,
    kind: String,
  ): Long? {
    if (!schedule.enabled || schedule.days.isEmpty()) return null

    val targetMinutes = if (kind == "start") schedule.startMinutes else schedule.endMinutes
    val overnight = isOvernight(schedule.startMinutes, schedule.endMinutes)
    val from = calendar(fromMillis)

    for (offset in 0 until 8) {
      val candidate = calendar(fromMillis).apply { add(Calendar.DAY_OF_YEAR, offset) }
      val weekday = candidate.get(Calendar.DAY_OF_WEEK) - 1

      val dayMatches = when {
        kind == "start" -> schedule.days.contains(weekday)
        overnight -> {
          val startWeekday = (weekday + 6) % 7
          schedule.days.contains(startWeekday)
        }
        else -> schedule.days.contains(weekday)
      }
      if (!dayMatches) continue

      candidate.set(Calendar.HOUR_OF_DAY, targetMinutes / 60)
      candidate.set(Calendar.MINUTE, targetMinutes % 60)
      candidate.set(Calendar.SECOND, 0)
      candidate.set(Calendar.MILLISECOND, 0)

      if (candidate.timeInMillis >= from.timeInMillis) {
        return candidate.timeInMillis
      }
    }
    return null
  }

  fun buildAlarmPlan(
    schedules: List<QuietPrefs.ScheduleSpec>,
    globalEnabled: Boolean,
    nowMillis: Long,
  ): List<QuietPrefs.AlarmSpec> {
    if (!globalEnabled) return emptyList()

    val plan = mutableListOf<QuietPrefs.AlarmSpec>()
    for (schedule in schedules) {
      if (!schedule.enabled) continue
      for (kind in listOf("start", "end")) {
        val at = getNextOccurrenceMillis(schedule, nowMillis, kind) ?: continue
        val active = resolveActiveQuietMode(schedules, at)
        plan.add(
          QuietPrefs.AlarmSpec(
            requestCode = alarmRequestCode(schedule.id, kind),
            triggerAtMillis = at,
            kind = kind,
            scheduleId = schedule.id,
            targetMode = active?.first,
          ),
        )
      }
    }
    return plan.sortedBy { it.triggerAtMillis }
  }

  fun alarmRequestCode(scheduleId: String, kind: String): Int {
    var hash = 17
    hash = 31 * hash + scheduleId.hashCode()
    hash = 31 * hash + kind.hashCode()
    return hash and 0x7fffffff
  }

  private fun calendar(millis: Long): Calendar =
    Calendar.getInstance().apply { timeInMillis = millis }
}
