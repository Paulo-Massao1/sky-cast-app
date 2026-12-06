import React, { createContext, useContext, useState, useMemo } from 'react';
import { useRouter } from 'expo-router';
import {
  Coordinates,
  CurrentWeather,
  DailyForecast,
  HourlyForecast,
  SavedCity,
} from '../types/weather';
import { CitySearchPreview } from '../services/weatherHelpers';
import { useCurrentWeather } from '../../features/current-weather/useCurrentWeather';
import { useFiveDayForecast } from '../../features/forecast/fiveDayForecast';
import { UserPreferences } from '../../features/settings/SettingsView';

interface WeatherContextValue {
  selectedCoords: Coordinates | null;
  currentWeather: CurrentWeather | null;
  lastUpdated: string;
  hourly: HourlyForecast[];
  daily: DailyForecast[];
  loading: boolean;
  forecastLoading: boolean;
  refreshing: boolean;
  error: string | null;
  forecastError: string | null;
  pinnedCities: CitySearchPreview[];
  prefs: UserPreferences;
  selectCoordinates: (coords: Coordinates) => void;
  selectCity: (city: SavedCity) => void;
  refreshWeather: () => void;
  togglePin: (city: CitySearchPreview) => void;
  setPrefs: (updated: UserPreferences) => void;
  formatTemp: (celsius: number) => string;
  formatWind: (mps: number) => string;
  formatPressure: (hpa: number) => string;
  formatPrecip: (mm: number) => string;
}

const WeatherContext = createContext<WeatherContextValue | undefined>(undefined);

export function WeatherProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  const [selectedCoords, setSelectedCoords] = useState<Coordinates | null>(null);
  const {
    data: currentWeather,
    isLoading: loading,
    error,
    refetch: refetchCurrent,
  } = useCurrentWeather(selectedCoords);

  const {
    hourly,
    daily,
    isLoading: forecastLoading,
    error: forecastError,
    refetch: refetchForecast,
  } = useFiveDayForecast(selectedCoords);

  const [refreshing, setRefreshing] = useState(false);
  const [pinnedCities, setPinnedCities] = useState<CitySearchPreview[]>([]);
  const [prefs, setPrefs] = useState<UserPreferences>({
    tempUnit: 'C',
    windUnit: 'km/h',
    pressureUnit: 'hPa',
    precipUnit: 'mm',
  });

  const selectCoordinates = (coords: Coordinates) => {
    setSelectedCoords(coords);
    router.navigate('/');
  };

  const selectCity = (city: SavedCity) => {
    selectCoordinates(city.coordinates);
  };

  const refreshWeather = () => {
    if (!selectedCoords) return;
    setRefreshing(true);
    refetchCurrent();
    refetchForecast();
    setTimeout(() => setRefreshing(false), 500);
  };

  const togglePin = (city: CitySearchPreview) => {
    setPinnedCities((prev) =>
      prev.some((item) => item.id === city.id)
        ? prev.filter((item) => item.id !== city.id)
        : [...prev, city]
    );
  };

  const formatTemp = (celsius: number) => {
    const val = prefs.tempUnit === 'C' ? celsius : (celsius * 9) / 5 + 32;
    return `${Math.round(val)}°`;
  };

  const formatWind = (mps: number) => {
    switch (prefs.windUnit) {
      case 'mph':
        return `${Math.round(mps * 2.23694)} mph`;
      case 'knots':
        return `${Math.round(mps * 1.94384)} knots`;
      case 'm/s':
        return `${mps.toFixed(1)} m/s`;
      default:
        return `${Math.round(mps * 3.6)} km/h`;
    }
  };

  const formatPressure = (hpa: number) => {
    switch (prefs.pressureUnit) {
      case 'inHg':
        return `${(hpa * 0.02953).toFixed(2)} inHg`;
      case 'mbar':
        return `${Math.round(hpa)} mbar`;
      default:
        return `${Math.round(hpa)} hPa`;
    }
  };

  const formatPrecip = (mm: number) =>
    prefs.precipUnit === 'in'
      ? `${(mm / 25.4).toFixed(2)} in`
      : `${mm.toFixed(1)} mm`;


  const lastUpdated = useMemo(() => {
  if (!currentWeather) return '';
  const timeStr = new Date().toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  return `UPDATED ${timeStr}`;
}, [currentWeather]);

  return (
    <WeatherContext.Provider
      value={{
        selectedCoords,
        currentWeather,
        lastUpdated,
        hourly,
        daily,
        loading,
        forecastLoading,
        refreshing,
        error,
        forecastError,
        pinnedCities,
        prefs,
        selectCoordinates,
        selectCity,
        refreshWeather,
        togglePin,
        setPrefs,
        formatTemp,
        formatWind,
        formatPressure,
        formatPrecip,
      }}
    >
      {children}
    </WeatherContext.Provider>
  );
}

export function useWeather() {
  const ctx = useContext(WeatherContext);
  if (!ctx) throw new Error('useWeather must be used inside WeatherProvider');
  return ctx;
}
