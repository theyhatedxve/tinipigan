import type { AndroidWeatherSensors } from './androidWeatherSensors';

export type SceneAtmosphere = 'day' | 'sunset' | 'night' | 'rainy';
export type WeatherCondition = 'clear' | 'cloudy' | 'rainy';

export type LocalWeatherSnapshot = {
  condition: WeatherCondition;
  atmosphere: SceneAtmosphere;
  timePhase: 'day' | 'sunset' | 'night';
  tempC: number;
  humidity: number;
  pressureHpa: number | null;
  fromSensors: boolean;
  label: string;
  phaseHint: string;
};

export function getTimePhase(now: Date = new Date()): 'day' | 'sunset' | 'night' {
  const hour = now.getHours();
  if (hour >= 16 && hour < 19) return 'sunset';
  if (hour >= 19 || hour < 6) return 'night';
  return 'day';
}

export function resolveAtmosphere(
  condition: WeatherCondition,
  now: Date = new Date()
): SceneAtmosphere {
  if (condition === 'rainy') return 'rainy';
  return getTimePhase(now);
}

/**
 * Automatic 100% offline local weather resolver.
 * Uses Android on-device environmental sensors (barometer, thermometer, hygrometer, light)
 * when available, falling back to local device clock & seasonal patterns with zero network calls.
 */
export function computeLocalWeather(
  now: Date = new Date(),
  sensors: AndroidWeatherSensors | null = null
): LocalWeatherSnapshot {
  const hour = now.getHours();
  const month = now.getMonth();
  const day = now.getDate();
  const timePhase = getTimePhase(now);

  const pressureHpa =
    typeof sensors?.pressureHpa === 'number' && Number.isFinite(sensors.pressureHpa)
      ? Math.round(sensors.pressureHpa)
      : null;
  const sensorHumidity =
    typeof sensors?.humidityPct === 'number' && Number.isFinite(sensors.humidityPct)
      ? Math.round(Math.max(0, Math.min(100, sensors.humidityPct)))
      : null;
  const sensorTemp =
    typeof sensors?.ambientTempC === 'number' && Number.isFinite(sensors.ambientTempC)
      ? Math.round(sensors.ambientTempC)
      : null;
  const lightLux =
    typeof sensors?.lightLux === 'number' && Number.isFinite(sensors.lightLux)
      ? sensors.lightLux
      : null;

  const hasWeatherSensor =
    pressureHpa !== null || sensorHumidity !== null || sensorTemp !== null;

  let condition: WeatherCondition;
  if (pressureHpa !== null || sensorHumidity !== null) {
    const lowPressure = pressureHpa !== null && pressureHpa < 1005;
    const dampFront =
      sensorHumidity !== null &&
      sensorHumidity >= 82 &&
      (pressureHpa === null || pressureHpa < 1012);
    const dimDay = timePhase === 'day' && lightLux !== null && lightLux < 400;

    if (lowPressure || dampFront) {
      condition = 'rainy';
    } else if (
      (pressureHpa !== null && pressureHpa < 1012) ||
      (sensorHumidity !== null && sensorHumidity >= 72) ||
      dimDay
    ) {
      condition = 'cloudy';
    } else {
      condition = 'clear';
    }
  } else {
    const isWetSeason = month >= 5 && month <= 10;
    const seed = (month * 31 + day * 7 + Math.floor(hour / 3)) % 10;
    condition = isWetSeason && seed >= 7 ? 'rainy' : seed >= 5 ? 'cloudy' : 'clear';
  }

  const atmosphere = resolveAtmosphere(condition, now);

  const fallbackTemp =
    (timePhase === 'day' ? 30 : timePhase === 'sunset' ? 28 : 24) +
    (condition === 'rainy' ? -3 : condition === 'cloudy' ? -1 : 1) +
    ((day + hour) % 2);
  const tempC = sensorTemp ?? fallbackTemp;
  const humidity =
    sensorHumidity ??
    (condition === 'rainy' ? 86 : condition === 'cloudy' ? 74 : timePhase === 'night' ? 78 : 64);

  const label =
    condition === 'rainy'
      ? 'Rainy'
      : condition === 'cloudy'
        ? 'Partly Cloudy'
        : timePhase === 'sunset'
          ? 'Golden Sunset'
          : timePhase === 'night'
            ? 'Clear Night'
            : 'Sunny Day';

  const phaseHint =
    atmosphere === 'rainy'
      ? 'Rainy scene active'
      : timePhase === 'sunset'
        ? 'Sunset · 4–7 PM'
        : timePhase === 'night'
          ? 'Night · 7 PM–6 AM'
          : 'Daytime · 6 AM–4 PM';

  return {
    condition,
    atmosphere,
    timePhase,
    tempC,
    humidity,
    pressureHpa,
    fromSensors: hasWeatherSensor,
    label,
    phaseHint,
  };
}
