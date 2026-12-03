import { env, hasOpenWeatherApiKey } from '@/shared/config/env'; // verify exact path in your project
import {
  SavedCity,
  WeatherReport,
  HourlyForecast,
  DailyForecast,
} from '@/shared/types/weather';

const WEATHER_BASE = 'https://api.openweathermap.org/data/2.5';
const GEO_BASE = 'https://api.openweathermap.org/geo/1.0';

export const POPULAR_CITIES: SavedCity[] = [
  { id: 'calgary', name: 'Calgary', region: 'AB', coordinates: { latitude: 51.0447, longitude: -114.0719 } },
  { id: 'vancouver', name: 'Vancouver', region: 'BC', coordinates: { latitude: 49.2827, longitude: -123.1207 } },
  { id: 'toronto', name: 'Toronto', region: 'ON', coordinates: { latitude: 43.6532, longitude: -79.3832 } },
  { id: 'new-york', name: 'New York', region: 'NY', coordinates: { latitude: 40.7128, longitude: -74.006 } },
];

export const SUGGESTED_CITIES: SavedCity[] = [
  { id: 'calgary', name: 'Calgary', region: 'Canada', coordinates: { latitude: 51.0447, longitude: -114.0719 } },
  { id: 'toronto', name: 'Toronto', region: 'Canada', coordinates: { latitude: 43.6532, longitude: -79.3832 } },
  { id: 'vancouver', name: 'Vancouver', region: 'Canada', coordinates: { latitude: 49.2827, longitude: -123.1207 } },
  { id: 'montreal', name: 'Montreal', region: 'Canada', coordinates: { latitude: 45.5017, longitude: -73.5673 } },
  { id: 'lisbon', name: 'Lisbon', region: 'Portugal', coordinates: { latitude: 38.7223, longitude: -9.1393 } },
  { id: 'sydney', name: 'Sydney', region: 'Australia', coordinates: { latitude: -33.8688, longitude: 151.2093 } },
  { id: 'nairobi', name: 'Nairobi', region: 'Kenya', coordinates: { latitude: -1.2921, longitude: 36.8219 } },
  { id: 'delhi', name: 'Delhi', region: 'India', coordinates: { latitude: 28.6139, longitude: 77.2090 } },
  
];

export function mapIconCodeToVector(
  iconCode: string
): 'weather-sunny' | 'weather-partly-cloudy' | 'weather-cloudy' | 'weather-rainy' | 'weather-snowy' {
  if (iconCode.startsWith('01')) return 'weather-sunny';
  if (iconCode.startsWith('02')) return 'weather-partly-cloudy';
  if (iconCode.startsWith('09') || iconCode.startsWith('10') || iconCode.startsWith('11')) {
    return 'weather-rainy';
  }
  if (iconCode.startsWith('13')) return 'weather-snowy';
  return 'weather-cloudy';
}

/**
 * 1. Live City Search (OpenWeather Geocoding API)
 */
export async function searchCitiesByName(query: string): Promise<SavedCity[]> {
  if (!query.trim() || !hasOpenWeatherApiKey) return [];

  const url = `${GEO_BASE}/direct?q=${encodeURIComponent(query)}&limit=6&appid=${env.openWeatherApiKey}`;
  const response = await fetch(url);
  if (!response.ok) return [];

  const results = await response.json();
  return results.map((item: any, index: number) => ({
    id: `${item.lat}-${item.lon}-${index}`,
    name: item.name,
    region: item.state || item.country || '',
    coordinates: {
      latitude: item.lat,
      longitude: item.lon,
    },
  }));
}

export interface CitySearchPreview extends SavedCity {
  countyOrState: string;
  localTimeText: string;
  tempCelsius: number;
  feelsLikeCelsius: number;
  highCelsius: number;
  lowCelsius: number;
  conditionText: string;
  iconCode: string;
  precipChancePercent: number;
  windSpeedKmh: number;
}

/**
 * Search cities and fetch live weather previews for State 2 search cards
 */
export async function searchCitiesWithPreviews(
  query: string
): Promise<CitySearchPreview[]> {
  if (!query.trim() || !hasOpenWeatherApiKey) return [];

  const geoUrl = `${GEO_BASE}/direct?q=${encodeURIComponent(query)}&limit=4&appid=${env.openWeatherApiKey}`;
  const geoRes = await fetch(geoUrl);
  if (!geoRes.ok) return [];

  const geoResults = await geoRes.json();

  const previews = await Promise.all(
    geoResults.map(async (item: any, idx: number) => {
      const city: SavedCity = {
        id: `${item.lat}-${item.lon}-${idx}`,
        name: item.name,
        region: item.country === 'US' || item.country === 'CA'
          ? `${item.state || ''}, ${item.country === 'CA' ? 'Canada' : item.country}`
          : item.country || item.state || '',
        coordinates: { latitude: item.lat, longitude: item.lon },
      };

      const weatherUrl = `${WEATHER_BASE}/weather?lat=${item.lat}&lon=${item.lon}&units=metric&appid=${env.openWeatherApiKey}`;
      const weatherRes = await fetch(weatherUrl);

      if (!weatherRes.ok) {
        return {
          ...city,
          countyOrState: item.state || item.country || '',
          localTimeText: 'Today',
          tempCelsius: 0,
          feelsLikeCelsius: 0,
          highCelsius: 0,
          lowCelsius: 0,
          conditionText: 'Clear',
          iconCode: '01d',
          precipChancePercent: 0,
          windSpeedKmh: 0,
        };
      }

      const w = await weatherRes.json();

      // Calculate target city's local time using OpenWeather's timezone offset (seconds)
      const utcMs = Date.now() + new Date().getTimezoneOffset() * 60000;
      const localDate = new Date(utcMs + (w.timezone ?? 0) * 1000);
      const timeFormatted = localDate.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
      });

      const condRaw = w.weather?.[0]?.description ?? 'Clear';
      const conditionText = condRaw.replace(/\b\w/g, (c: string) => c.toUpperCase());

      return {
        ...city,
        countyOrState: item.state || item.country || '',
        localTimeText: `${timeFormatted} · Today`,
        tempCelsius: w.main.temp,
        feelsLikeCelsius: w.main.feels_like,
        highCelsius: w.main.temp_max,
        lowCelsius: w.main.temp_min,
        conditionText,
        iconCode: w.weather?.[0]?.icon ?? '01d',
        precipChancePercent: w.rain ? 70 : w.snow ? 60 : Math.min(w.clouds?.all ?? 0, 40),
        windSpeedKmh: Math.round((w.wind?.speed ?? 0) * 3.6),
      };
    })
  );

  return previews;
}

/**
 * 2. Live Weather & 5-Day Forecast
 */
export async function fetchWeatherByCoordinates(
  city: SavedCity
): Promise<WeatherReport> {
  if (!hasOpenWeatherApiKey) {
    throw new Error('Missing EXPO_PUBLIC_OPENWEATHER_API_KEY in .env');
  }

  const { latitude, longitude } = city.coordinates;
  const params = `lat=${latitude}&lon=${longitude}&units=metric&appid=${env.openWeatherApiKey}`;

  const [currentRes, forecastRes] = await Promise.all([
    fetch(`${WEATHER_BASE}/weather?${params}`),
    fetch(`${WEATHER_BASE}/forecast?${params}`),
  ]);

  if (!currentRes.ok || !forecastRes.ok) {
    throw new Error('Failed to fetch weather telemetry from OpenWeather.');
  }

  const currentJson = await currentRes.json();
  const forecastJson = await forecastRes.json();

  // Map next 6 forecast slices (18 hours) for Hourly Trajectory
  const hourly: HourlyForecast[] = forecastJson.list.slice(0, 6).map((slot: any, idx: number) => {
    const dateObj = new Date(slot.dt * 1000);
    const label =
      idx === 0
        ? 'NOW'
        : dateObj.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true });

    return {
      time: label,
      condition: {
        description: slot.weather[0]?.main ?? 'Clear',
        iconCode: slot.weather[0]?.icon ?? '01d',
      },
      temperatureCelsius: slot.main.temp,
      precipChancePercent: Math.round((slot.pop ?? 0) * 100),
      isNow: idx === 0,
    };
  });

  // Aggregate 3-hour slices into daily High/Low summaries for 5-Day Outlook
  const dailyMap = new Map<string, DailyForecast>();
  for (const slot of forecastJson.list) {
    const dateKey = slot.dt_txt.split(' ')[0];
    const tempMin = slot.main.temp_min;
    const tempMax = slot.main.temp_max;
    const popPct = Math.round((slot.pop ?? 0) * 100);

    if (!dailyMap.has(dateKey)) {
      dailyMap.set(dateKey, {
        date: dateKey,
        condition: {
          description: slot.weather[0]?.main ?? 'Clear',
          iconCode: slot.weather[0]?.icon ?? '01d',
        },
        highCelsius: tempMax,
        lowCelsius: tempMin,
        precipChancePercent: popPct,
      });
    } else {
      const existing = dailyMap.get(dateKey)!;
      existing.highCelsius = Math.max(existing.highCelsius, tempMax);
      existing.lowCelsius = Math.min(existing.lowCelsius, tempMin);
      existing.precipChancePercent = Math.max(existing.precipChancePercent ?? 0, popPct);
    }
  }

  

  const nowTime = new Date().toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  return {
    city,
    updatedAt: `UPDATED ${nowTime}`,
    current: {
      cityName: `${city.name}, ${city.region}`,
      condition: {
        description:
          currentJson.weather[0]?.description?.replace(/\b\w/g, (c: string) => c.toUpperCase()) ??
          'Clear',
        iconCode: currentJson.weather[0]?.icon ?? '01d',
      },
      humidityPercent: currentJson.main.humidity,
      temperatureCelsius: currentJson.main.temp,
      feelsLikeCelsius: currentJson.main.feels_like,
      windSpeedMetresPerSecond: currentJson.wind.speed,
      pressureHpa: currentJson.main.pressure,
      precipMm: currentJson.rain?.['1h'] ?? currentJson.snow?.['1h'] ?? 0,
    },
    hourly,
    daily: Array.from(dailyMap.values()).slice(0, 5),
  };
}