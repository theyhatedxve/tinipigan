import { Platform } from 'react-native';

export type AndroidWeatherSensors = {
  pressureHpa?: number;
  ambientTempC?: number;
  humidityPct?: number;
  lightLux?: number;
};

type NativeWeatherModule = {
  readLocalWeatherSensors?: () => Promise<string | null>;
};

let cachedNative: NativeWeatherModule | null | undefined;

function getNativeWeatherModule(): NativeWeatherModule | null {
  if (Platform.OS !== 'android') return null;
  if (cachedNative !== undefined) return cachedNative;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const core = require('expo-modules-core') as {
      requireOptionalNativeModule?: (name: string) => NativeWeatherModule | null;
    };
    cachedNative = core.requireOptionalNativeModule?.('TinipiganWidgets') ?? null;
  } catch {
    cachedNative = null;
  }
  return cachedNative;
}

export async function readAndroidWeatherSensors(): Promise<AndroidWeatherSensors | null> {
  const mod = getNativeWeatherModule();
  if (!mod?.readLocalWeatherSensors) return null;
  try {
    const raw = await mod.readLocalWeatherSensors();
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AndroidWeatherSensors;
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}
