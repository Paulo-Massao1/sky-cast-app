import { env, hasOpenWeatherApiKey } from '@/shared/config/env';
import type {
  Coordinates,
  DailyForecast,
  HourlyForecast,
} from '@/shared/types/weather';

const FORECAST_BASE_URL = 'https://api.openweathermap.org/data/2.5/forecast';

export interface ForecastResult {
  hourly: HourlyForecast[];
  daily: DailyForecast[];
}

export async function fetchForecastData(
  coordinates: Coordinates,
  signal?: AbortSignal,
): Promise<ForecastResult> {
  if (!hasOpenWeatherApiKey) {
    throw new Error('Missing EXPO_PUBLIC_OPENWEATHER_API_KEY in .env');
  }

  const query = [
    `lat=${coordinates.latitude}`,
    `lon=${coordinates.longitude}`,
    'units=metric',
    `appid=${encodeURIComponent(env.openWeatherApiKey)}`,
  ].join('&');

  const response = await fetch(`${FORECAST_BASE_URL}?${query}`, { signal });

  if (!response.ok) {
    throw new Error(`Forecast request failed with status ${response.status}.`);
  }

  const forecastJson = await response.json();
  const list = forecastJson.list ?? [];

  const hourly: HourlyForecast[] = list.slice(0, 6).map((slot: any, idx: number) => {
    const dt = new Date(slot.dt * 1000);
    const timeLabel =
      idx === 0
        ? 'Now'
        : dt.toLocaleTimeString('en-US', {
            hour: 'numeric',
            hour12: true,
          });

    return {
      time: timeLabel,
      temperatureCelsius: slot.main.temp,
      precipChancePercent: Math.round((slot.pop ?? 0) * 100),
      isNow: idx === 0,
      condition: {
        description: slot.weather?.[0]?.main ?? 'Clear',
        iconCode: slot.weather?.[0]?.icon ?? '01d',
      },
    };
  });

  const dailyMap = new Map<string, DailyForecast>();

  for (const slot of list) {
    const dateKey = slot.dt_txt.split(' ')[0];
    const tempMin = slot.main.temp_min;
    const tempMax = slot.main.temp_max;
    const popPct = Math.round((slot.pop ?? 0) * 100);

    if (!dailyMap.has(dateKey)) {
      dailyMap.set(dateKey, {
        date: dateKey,
        condition: {
          description: slot.weather?.[0]?.main ?? 'Clear',
          iconCode: slot.weather?.[0]?.icon ?? '01d',
        },
        highCelsius: tempMax,
        lowCelsius: tempMin,
        precipChancePercent: popPct,
      });
    } else {
      const existing = dailyMap.get(dateKey)!;
      existing.highCelsius = Math.max(existing.highCelsius, tempMax);
      existing.lowCelsius = Math.min(existing.lowCelsius, tempMin);
      existing.precipChancePercent = Math.max(
        existing.precipChancePercent ?? 0,
        popPct,
      );
    }
  }

  return {
    hourly,
    daily: Array.from(dailyMap.values()).slice(0, 5),
  };
}
