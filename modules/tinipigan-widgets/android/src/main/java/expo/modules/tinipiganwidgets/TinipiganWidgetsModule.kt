package expo.modules.tinipiganwidgets

import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

internal const val WIDGET_PREFS_NAME = "tinipigan_widgets_v1"
internal const val WIDGET_SNAPSHOT_KEY = "snapshot_json"

class TinipiganWidgetsModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("TinipiganWidgets")

    AsyncFunction("updateSnapshot") { snapshotJson: String ->
      val ctx = appContext.reactContext ?: return@AsyncFunction false
      ctx.getSharedPreferences(WIDGET_PREFS_NAME, Context.MODE_PRIVATE)
        .edit()
        .putString(WIDGET_SNAPSHOT_KEY, snapshotJson)
        .apply()

      val manager = AppWidgetManager.getInstance(ctx)
      val providers = listOf(
        MedicineCompactWidget::class.java,
        MedicineWideWidget::class.java,
        FinanceCompactWidget::class.java,
        FinanceWideWidget::class.java,
        TasksWideWidget::class.java,
        CalendarLargeWidget::class.java,
      )
      providers.forEach { cls ->
        val ids = manager.getAppWidgetIds(ComponentName(ctx, cls))
        if (ids.isNotEmpty()) {
          val intent = Intent(ctx, cls).apply {
            action = AppWidgetManager.ACTION_APPWIDGET_UPDATE
            putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, ids)
          }
          ctx.sendBroadcast(intent)
        }
      }
      true
    }
  }
}
