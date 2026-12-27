package expo.modules.tinipiganwidgets

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.widget.RemoteViews
import org.json.JSONObject

private fun readSnapshot(context: Context): JSONObject {
  val raw = context.getSharedPreferences(WIDGET_PREFS_NAME, Context.MODE_PRIVATE)
    .getString(WIDGET_SNAPSHOT_KEY, null)
  return try {
    if (raw.isNullOrBlank()) JSONObject() else JSONObject(raw)
  } catch (_: Exception) {
    JSONObject()
  }
}

private fun openRouteIntent(context: Context, path: String, requestCode: Int): PendingIntent {
  val intent = Intent(Intent.ACTION_VIEW, Uri.parse("tinipigan://$path")).apply {
    flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
  }
  return PendingIntent.getActivity(
    context,
    requestCode,
    intent,
    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
  )
}

private fun applyPillStyle(views: RemoteViews, viewId: Int, active: Boolean) {
  views.setInt(
    viewId,
    "setBackgroundResource",
    if (active) R.drawable.widget_pill_accent else R.drawable.widget_pill_success
  )
  views.setTextColor(
    viewId,
    Color.parseColor(if (active) "#FFFFFF" else "#D1FAE5")
  )
}

private fun calendarBarForItem(text: String): Int {
  return when {
    text.startsWith("Medicine:", ignoreCase = true) -> R.drawable.widget_bar_violet
    text.startsWith("Task:", ignoreCase = true) -> R.drawable.widget_bar_amber
    text.startsWith("Today spent:", ignoreCase = true) -> R.drawable.widget_bar_emerald
    else -> R.drawable.widget_bar_muted
  }
}

class MedicineCompactWidget : AppWidgetProvider() {
  override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
    val med = readSnapshot(context).optJSONObject("medicine")
    val nextName = med?.optString("nextName").takeUnless { it.isNullOrBlank() } ?: "No doses due"
    val nextDose = med?.optString("nextDose").takeUnless { it.isNullOrBlank() } ?: "All caught up"
    val nextTime = med?.optString("nextTime").takeUnless { it.isNullOrBlank() } ?: "Open app"
    val dueCount = med?.optInt("dueCount", -1) ?: -1
    val hasDue = if (dueCount >= 0) dueCount > 0 else !nextName.equals("No doses due", ignoreCase = true)

    for (id in ids) {
      val views = RemoteViews(context.packageName, R.layout.widget_medicine_compact)
      views.setTextViewText(R.id.med_name, nextName)
      views.setTextViewText(R.id.med_dose, nextDose)
      views.setTextViewText(R.id.med_time, nextTime)
      views.setImageViewResource(
        R.id.med_status_dot,
        if (hasDue) R.drawable.widget_dot_amber else R.drawable.widget_dot_emerald
      )
      applyPillStyle(views, R.id.med_time, hasDue)
      views.setOnClickPendingIntent(R.id.widget_root, openRouteIntent(context, "medicine", 101))
      manager.updateAppWidget(id, views)
    }
  }
}

class MedicineWideWidget : AppWidgetProvider() {
  override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
    val med = readSnapshot(context).optJSONObject("medicine")
    val badge = med?.optString("badge").takeUnless { it.isNullOrBlank() } ?: "Caught up"
    val row1 = med?.optString("row1").takeUnless { it.isNullOrBlank() } ?: "No upcoming doses"
    val row2 = med?.optString("row2").takeUnless { it.isNullOrBlank() } ?: "Tap to manage medicines"
    val dueCount = med?.optInt("dueCount", -1) ?: -1
    val hasDue = if (dueCount >= 0) dueCount > 0 else badge.contains("due", ignoreCase = true)
    val hasSecond = if (dueCount >= 0) dueCount > 1 else !row2.startsWith("Tap to", ignoreCase = true)

    for (id in ids) {
      val views = RemoteViews(context.packageName, R.layout.widget_medicine_wide)
      views.setTextViewText(R.id.med_badge, badge)
      views.setTextViewText(R.id.med_row_1, row1)
      views.setTextViewText(R.id.med_row_2, row2)
      applyPillStyle(views, R.id.med_badge, hasDue)
      views.setImageViewResource(
        R.id.med_bar_1,
        if (hasDue) R.drawable.widget_bar_violet else R.drawable.widget_bar_emerald
      )
      views.setImageViewResource(
        R.id.med_bar_2,
        if (hasSecond) R.drawable.widget_bar_violet else R.drawable.widget_bar_muted
      )
      views.setOnClickPendingIntent(R.id.widget_root, openRouteIntent(context, "medicine", 102))
      manager.updateAppWidget(id, views)
    }
  }
}

class FinanceCompactWidget : AppWidgetProvider() {
  override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
    val fin = readSnapshot(context).optJSONObject("finance")
    val currency = fin?.optString("currency").takeUnless { it.isNullOrBlank() } ?: "PHP"
    val income = fin?.optString("income").takeUnless { it.isNullOrBlank() } ?: "₱0.00"
    val expense = fin?.optString("expense").takeUnless { it.isNullOrBlank() } ?: "₱0.00"

    for (id in ids) {
      val views = RemoteViews(context.packageName, R.layout.widget_finance_compact)
      views.setTextViewText(R.id.fin_compact_currency, currency)
      views.setTextViewText(R.id.fin_income, income)
      views.setTextViewText(R.id.fin_expense, expense)
      views.setOnClickPendingIntent(R.id.widget_root, openRouteIntent(context, "finance", 103))
      manager.updateAppWidget(id, views)
    }
  }
}

class FinanceWideWidget : AppWidgetProvider() {
  override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
    val fin = readSnapshot(context).optJSONObject("finance")
    val currency = fin?.optString("currency").takeUnless { it.isNullOrBlank() } ?: "PHP"
    val income = fin?.optString("income").takeUnless { it.isNullOrBlank() } ?: "₱0.00"
    val expense = fin?.optString("expense").takeUnless { it.isNullOrBlank() } ?: "₱0.00"
    val ratio = (fin?.optInt("incomeRatioPct", 50) ?: 50).coerceIn(0, 100)
    val summary = fin?.optString("summary").takeUnless { it.isNullOrBlank() } ?: "Cashflow pulse"

    for (id in ids) {
      val views = RemoteViews(context.packageName, R.layout.widget_finance_wide)
      views.setTextViewText(R.id.fin_period, currency)
      views.setTextViewText(R.id.fin_income_wide, income)
      views.setTextViewText(R.id.fin_expense_wide, expense)
      views.setProgressBar(R.id.fin_ratio_bar, 100, ratio, false)
      views.setTextViewText(R.id.fin_summary, summary)
      views.setOnClickPendingIntent(R.id.widget_root, openRouteIntent(context, "finance", 104))
      manager.updateAppWidget(id, views)
    }
  }
}

class TasksWideWidget : AppWidgetProvider() {
  override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
    val tasks = readSnapshot(context).optJSONObject("tasks")
    val badge = tasks?.optString("badge").takeUnless { it.isNullOrBlank() } ?: "0 open"
    val row1 = tasks?.optString("row1").takeUnless { it.isNullOrBlank() } ?: "All caught up"
    val row2 = tasks?.optString("row2").takeUnless { it.isNullOrBlank() } ?: "Tap to add a task"
    val openCount = tasks?.optInt("openCount", -1) ?: -1
    val hasOpen = if (openCount >= 0) openCount > 0 else !badge.startsWith("0")
    val hasSecond = if (openCount >= 0) openCount > 1 else !row2.startsWith("Tap to", ignoreCase = true)

    for (id in ids) {
      val views = RemoteViews(context.packageName, R.layout.widget_tasks_wide)
      views.setTextViewText(R.id.tasks_count, badge)
      views.setTextViewText(R.id.task_row_1, row1)
      views.setTextViewText(R.id.task_row_2, row2)
      applyPillStyle(views, R.id.tasks_count, hasOpen)
      views.setImageViewResource(
        R.id.task_dot_1,
        if (hasOpen) R.drawable.widget_dot_amber else R.drawable.widget_dot_emerald
      )
      views.setImageViewResource(
        R.id.task_dot_2,
        if (hasSecond) R.drawable.widget_dot_violet else R.drawable.widget_dot_muted
      )
      views.setOnClickPendingIntent(R.id.widget_root, openRouteIntent(context, "tasks", 105))
      manager.updateAppWidget(id, views)
    }
  }
}

class CalendarLargeWidget : AppWidgetProvider() {
  override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
    val cal = readSnapshot(context).optJSONObject("calendar")
    val dayNum = cal?.optString("dayNum").takeUnless { it.isNullOrBlank() } ?: "--"
    val weekday = cal?.optString("weekday").takeUnless { it.isNullOrBlank() } ?: "Today"
    val monthYear = cal?.optString("monthYear").takeUnless { it.isNullOrBlank() } ?: "Tinipigan Calendar"
    val item1 = cal?.optString("row1").takeUnless { it.isNullOrBlank() } ?: "No items scheduled today"
    val item2 = cal?.optString("row2").takeUnless { it.isNullOrBlank() } ?: "Open Tinipigan to view full calendar"
    val item3 = cal?.optString("row3").takeUnless { it.isNullOrBlank() } ?: "Tasks · Finance · Medicine"
    val count = cal?.optInt("count", -1) ?: -1
    val badgeText = when {
      count > 1 -> "$count items"
      count == 1 -> "1 item"
      count == 0 -> "Clear"
      else -> "Today"
    }

    for (id in ids) {
      val views = RemoteViews(context.packageName, R.layout.widget_calendar_large)
      views.setTextViewText(R.id.cal_day_num, dayNum)
      views.setTextViewText(R.id.cal_weekday, weekday)
      views.setTextViewText(R.id.cal_month, monthYear)
      views.setTextViewText(R.id.cal_badge, badgeText)
      applyPillStyle(views, R.id.cal_badge, count > 0)
      views.setTextViewText(R.id.cal_item_1, item1)
      views.setTextViewText(R.id.cal_item_2, item2)
      views.setTextViewText(R.id.cal_item_3, item3)
      views.setImageViewResource(R.id.cal_bar_1, calendarBarForItem(item1))
      views.setImageViewResource(R.id.cal_bar_2, calendarBarForItem(item2))
      views.setImageViewResource(R.id.cal_bar_3, calendarBarForItem(item3))
      views.setOnClickPendingIntent(R.id.widget_root, openRouteIntent(context, "calendar", 106))
      manager.updateAppWidget(id, views)
    }
  }
}
