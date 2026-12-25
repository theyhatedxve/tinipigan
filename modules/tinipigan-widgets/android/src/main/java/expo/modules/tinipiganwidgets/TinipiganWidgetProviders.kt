package expo.modules.tinipiganwidgets

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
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

class MedicineCompactWidget : AppWidgetProvider() {
  override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
    val med = readSnapshot(context).optJSONObject("medicine")
    for (id in ids) {
      val views = RemoteViews(context.packageName, R.layout.widget_medicine_compact)
      views.setTextViewText(R.id.med_name, med?.optString("nextName").takeUnless { it.isNullOrBlank() } ?: "No doses due")
      views.setTextViewText(R.id.med_dose, med?.optString("nextDose").takeUnless { it.isNullOrBlank() } ?: "All caught up")
      views.setTextViewText(R.id.med_time, med?.optString("nextTime").takeUnless { it.isNullOrBlank() } ?: "Open app")
      views.setOnClickPendingIntent(R.id.widget_root, openRouteIntent(context, "medicine", 101))
      manager.updateAppWidget(id, views)
    }
  }
}

class MedicineWideWidget : AppWidgetProvider() {
  override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
    val med = readSnapshot(context).optJSONObject("medicine")
    for (id in ids) {
      val views = RemoteViews(context.packageName, R.layout.widget_medicine_wide)
      views.setTextViewText(R.id.med_badge, med?.optString("badge").takeUnless { it.isNullOrBlank() } ?: "Today")
      views.setTextViewText(R.id.med_row_1, med?.optString("row1").takeUnless { it.isNullOrBlank() } ?: "No upcoming doses")
      views.setTextViewText(R.id.med_row_2, med?.optString("row2").takeUnless { it.isNullOrBlank() } ?: "Tap to manage medicines")
      views.setOnClickPendingIntent(R.id.widget_root, openRouteIntent(context, "medicine", 102))
      manager.updateAppWidget(id, views)
    }
  }
}

class FinanceCompactWidget : AppWidgetProvider() {
  override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
    val fin = readSnapshot(context).optJSONObject("finance")
    for (id in ids) {
      val views = RemoteViews(context.packageName, R.layout.widget_finance_compact)
      views.setTextViewText(R.id.fin_income, fin?.optString("income").takeUnless { it.isNullOrBlank() } ?: "₱0.00")
      views.setTextViewText(R.id.fin_expense, fin?.optString("expense").takeUnless { it.isNullOrBlank() } ?: "₱0.00")
      views.setOnClickPendingIntent(R.id.widget_root, openRouteIntent(context, "finance", 103))
      manager.updateAppWidget(id, views)
    }
  }
}

class FinanceWideWidget : AppWidgetProvider() {
  override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
    val fin = readSnapshot(context).optJSONObject("finance")
    for (id in ids) {
      val views = RemoteViews(context.packageName, R.layout.widget_finance_wide)
      views.setTextViewText(R.id.fin_period, fin?.optString("currency").takeUnless { it.isNullOrBlank() } ?: "PHP")
      views.setTextViewText(R.id.fin_income_wide, fin?.optString("income").takeUnless { it.isNullOrBlank() } ?: "₱0.00")
      views.setTextViewText(R.id.fin_expense_wide, fin?.optString("expense").takeUnless { it.isNullOrBlank() } ?: "₱0.00")
      views.setOnClickPendingIntent(R.id.widget_root, openRouteIntent(context, "finance", 104))
      manager.updateAppWidget(id, views)
    }
  }
}

class TasksWideWidget : AppWidgetProvider() {
  override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
    val tasks = readSnapshot(context).optJSONObject("tasks")
    for (id in ids) {
      val views = RemoteViews(context.packageName, R.layout.widget_tasks_wide)
      views.setTextViewText(R.id.tasks_count, tasks?.optString("badge").takeUnless { it.isNullOrBlank() } ?: "0 open")
      views.setTextViewText(R.id.task_row_1, tasks?.optString("row1").takeUnless { it.isNullOrBlank() } ?: "All caught up")
      views.setTextViewText(R.id.task_row_2, tasks?.optString("row2").takeUnless { it.isNullOrBlank() } ?: "Tap to add a task")
      views.setOnClickPendingIntent(R.id.widget_root, openRouteIntent(context, "tasks", 105))
      manager.updateAppWidget(id, views)
    }
  }
}

class CalendarLargeWidget : AppWidgetProvider() {
  override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
    val cal = readSnapshot(context).optJSONObject("calendar")
    for (id in ids) {
      val views = RemoteViews(context.packageName, R.layout.widget_calendar_large)
      views.setTextViewText(R.id.cal_day_num, cal?.optString("dayNum").takeUnless { it.isNullOrBlank() } ?: "--")
      views.setTextViewText(R.id.cal_weekday, cal?.optString("weekday").takeUnless { it.isNullOrBlank() } ?: "Today")
      views.setTextViewText(R.id.cal_month, cal?.optString("monthYear").takeUnless { it.isNullOrBlank() } ?: "Tinipigan Calendar")
      views.setTextViewText(R.id.cal_item_1, cal?.optString("row1").takeUnless { it.isNullOrBlank() } ?: "No items scheduled today")
      views.setTextViewText(R.id.cal_item_2, cal?.optString("row2").takeUnless { it.isNullOrBlank() } ?: "Open Tinipigan to view calendar")
      views.setTextViewText(R.id.cal_item_3, cal?.optString("row3").takeUnless { it.isNullOrBlank() } ?: "Tasks · Finance · Medicine")
      views.setOnClickPendingIntent(R.id.widget_root, openRouteIntent(context, "calendar", 106))
      manager.updateAppWidget(id, views)
    }
  }
}
