import { useEffect, useState } from 'react';

import {
  readAndroidWeatherSensors,
  type AndroidWeatherSensors,
} from './androidWeatherSensors';
import { computeLocalWeather } from './localWeather';

let cachedSensors: AndroidWeatherSensors | null = null;

/**
 * Automatic offline local weather & time-of-day atmosphere hook.
 * Reads Android hardware environmental sensors when available and ticks
 * automatically so Day -> Sunset -> Night -> Rainy rotate on their own.
 */
export function useLocalWeather() {
  const [sensors, setSensors] = useState<AndroidWeatherSensors | null>(cachedSensors);
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    let active = true;

    async function sampleSensors() {
      const reading = await readAndroidWeatherSensors();
      if (active && reading) {
        cachedSensors = reading;
        setSensors(reading);
      }
    }

    void sampleSensors();
    const clockTimer = setInterval(() => setNow(new Date()), 30_000);
    const sensorTimer = setInterval(() => { void sampleSensors(); }, 120_000);

    return () => {
      active = false;
      clearInterval(clockTimer);
      clearInterval(sensorTimer);
    };
  }, []);

  const snapshot = computeLocalWeather(now, sensors);

  return {
    now,
    ...snapshot,
  };
}
