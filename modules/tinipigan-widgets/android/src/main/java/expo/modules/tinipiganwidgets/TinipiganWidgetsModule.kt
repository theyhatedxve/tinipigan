package expo.modules.tinipiganwidgets

import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import org.json.JSONObject
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit

internal const val WIDGET_PREFS_NAME = "tinipigan_widgets_v1"
internal const val WIDGET_SNAPSHOT_KEY = "snapshot_json"

class TinipiganWidgetsModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("TinipiganWidgets")

    AsyncFunction("readLocalWeatherSensors") {
      val ctx = appContext.reactContext ?: return@AsyncFunction null
      val sm = ctx.getSystemService(Context.SENSOR_SERVICE) as? SensorManager
        ?: return@AsyncFunction null

      val targets = listOf(
        Sensor.TYPE_PRESSURE,
        Sensor.TYPE_AMBIENT_TEMPERATURE,
        Sensor.TYPE_RELATIVE_HUMIDITY,
        Sensor.TYPE_LIGHT,
      ).mapNotNull { sm.getDefaultSensor(it) }

      if (targets.isEmpty()) return@AsyncFunction null

      val readings = mutableMapOf<Int, Float>()
      val latch = CountDownLatch(targets.size)
      val listener = object : SensorEventListener {
        override fun onSensorChanged(event: SensorEvent) {
          val type = event.sensor.type
          if (!readings.containsKey(type) && event.values.isNotEmpty()) {
            readings[type] = event.values[0]
            latch.countDown()
          }
        }
        override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) {}
      }

      targets.forEach { sm.registerListener(listener, it, SensorManager.SENSOR_DELAY_NORMAL) }
      try {
        latch.await(350, TimeUnit.MILLISECONDS)
      } finally {
        sm.unregisterListener(listener)
      }

      if (readings.isEmpty()) return@AsyncFunction null
      val json = JSONObject()
      readings[Sensor.TYPE_PRESSURE]?.let { json.put("pressureHpa", it.toDouble()) }
      readings[Sensor.TYPE_AMBIENT_TEMPERATURE]?.let { json.put("ambientTempC", it.toDouble()) }
      readings[Sensor.TYPE_RELATIVE_HUMIDITY]?.let { json.put("humidityPct", it.toDouble()) }
      readings[Sensor.TYPE_LIGHT]?.let { json.put("lightLux", it.toDouble()) }
      json.toString()
    }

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
