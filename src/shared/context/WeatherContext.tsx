import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useRouter } from 'expo-router';

import { useCurrentWeather } from '@/features/current-weather/useCurrentWeather';
import { useFiveDayForecast } from '@/features/forecast/fiveDayForecast';
import type { UserPreferences } from '@/features/settings/SettingsView';
import { supabase } from '@/shared/config/supabase';
import { useAuth } from '@/shared/context/AuthContext';
import type { CitySearchPreview } from '@/shared/services/weatherHelpers';
import type {
  Coordinates,
  CurrentWeather,
  DailyForecast,
  HourlyForecast,
  SavedCity,
} from '@/shared/types/weather';

type SavedCityRow = {
  city_id: string;
  city_name: string;
  latitude: number;
  longitude: number;
  region: string;
  county_or_state: string;
  local_time_text: string;
  temp_celsius: number;
  feels_like_celsius: number;
  high_celsius: number;
  low_celsius: number;
  condition_text: string;
  icon_code: string;
  precip_chance_percent: number;
  wind_speed_kmh: number;
};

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
  pinnedCitiesLoading: boolean;
  pinnedCitiesError: string | null;
  updatingPinnedCityId: string | null;
  prefs: UserPreferences;
  selectCoordinates: (coords: Coordinates) => void;
  selectCity: (city: SavedCity) => void;
  refreshWeather: () => void;
  togglePin: (city: CitySearchPreview) => Promise<void>;
  setPrefs: (updated: UserPreferences) => void;
  formatTemp: (celsius: number) => string;
  formatWind: (mps: number) => string;
  formatPressure: (hpa: number) => string;
  formatPrecip: (mm: number) => string;
}

const WeatherContext = createContext<WeatherContextValue | undefined>(undefined);

const savedCityColumns = [
  'city_id',
  'city_name',
  'latitude',
  'longitude',
  'region',
  'county_or_state',
  'local_time_text',
  'temp_celsius',
  'feels_like_celsius',
  'high_celsius',
  'low_celsius',
  'condition_text',
  'icon_code',
  'precip_chance_percent',
  'wind_speed_kmh',
].join(',');

function mapSavedCity(row: SavedCityRow): CitySearchPreview {
  return {
    id: row.city_id,
    name: row.city_name,
    coordinates: {
      latitude: row.latitude,
      longitude: row.longitude,
    },
    region: row.region,
    countyOrState: row.county_or_state,
    localTimeText: row.local_time_text,
    tempCelsius: row.temp_celsius,
    feelsLikeCelsius: row.feels_like_celsius,
    highCelsius: row.high_celsius,
    lowCelsius: row.low_celsius,
    conditionText: row.condition_text,
    iconCode: row.icon_code,
    precipChancePercent: row.precip_chance_percent,
    windSpeedKmh: row.wind_speed_kmh,
  };
}

function toSavedCityRow(city: CitySearchPreview, userId: string) {
  return {
    user_id: userId,
    city_id: city.id,
    city_name: city.name,
    latitude: city.coordinates.latitude,
    longitude: city.coordinates.longitude,
    region: city.region,
    county_or_state: city.countyOrState,
    local_time_text: city.localTimeText,
    temp_celsius: city.tempCelsius,
    feels_like_celsius: city.feelsLikeCelsius,
    high_celsius: city.highCelsius,
    low_celsius: city.lowCelsius,
    condition_text: city.conditionText,
    icon_code: city.iconCode,
    precip_chance_percent: city.precipChancePercent,
    wind_speed_kmh: city.windSpeedKmh,
  };
}

export function WeatherProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user } = useAuth();
  const [selectedCoords, setSelectedCoords] = useState<Coordinates | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [pinnedCities, setPinnedCities] = useState<CitySearchPreview[]>([]);
  const [pinnedCitiesLoading, setPinnedCitiesLoading] = useState(false);
  const [pinnedCitiesError, setPinnedCitiesError] = useState<string | null>(null);
  const [updatingPinnedCityId, setUpdatingPinnedCityId] = useState<string | null>(null);
  const [prefs, setPrefs] = useState<UserPreferences>({
    tempUnit: 'C',
    windUnit: 'km/h',
    pressureUnit: 'hPa',
    precipUnit: 'mm',
  });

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

  useEffect(() => {
    let active = true;

    if (!user) {
      queueMicrotask(() => {
        if (!active) return;
        setPinnedCities([]);
        setPinnedCitiesError(null);
        setPinnedCitiesLoading(false);
      });
      return () => {
        active = false;
      };
    }

    const loadPinnedCities = async () => {
      setPinnedCitiesLoading(true);
      setPinnedCitiesError(null);

      const { data, error: loadError } = await supabase
        .from('saved_cities')
        .select(savedCityColumns)
        .eq('user_id', user.id);

      if (!active) return;

      if (loadError) {
        setPinnedCitiesError('Unable to load pinned cities.');
      } else {
        setPinnedCities((data as unknown as SavedCityRow[]).map(mapSavedCity));
      }

      setPinnedCitiesLoading(false);
    };

    void loadPinnedCities();

    return () => {
      active = false;
    };
  }, [user]);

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

  const togglePin = async (city: CitySearchPreview) => {
    if (updatingPinnedCityId === city.id) return;

    const alreadyPinned = pinnedCities.some((item) => item.id === city.id);
    setPinnedCitiesError(null);

    if (!user) {
      setPinnedCities((current) =>
        alreadyPinned
          ? current.filter((item) => item.id !== city.id)
          : [...current, city]
      );
      return;
    }

    setUpdatingPinnedCityId(city.id);

    const { error: updateError } = alreadyPinned
      ? await supabase
          .from('saved_cities')
          .delete()
          .eq('user_id', user.id)
          .eq('city_id', city.id)
      : await supabase.from('saved_cities').insert(toSavedCityRow(city, user.id));

    if (updateError) {
      setPinnedCitiesError(
        alreadyPinned
          ? 'Unable to remove the pinned city.'
          : 'Unable to save the pinned city.'
      );
      setUpdatingPinnedCityId(null);
      return;
    }

    setPinnedCities((current) =>
      alreadyPinned
        ? current.filter((item) => item.id !== city.id)
        : [...current, city]
    );
    setUpdatingPinnedCityId(null);
  };

  const formatTemp = (celsius: number) => {
    const value = prefs.tempUnit === 'C' ? celsius : (celsius * 9) / 5 + 32;
    return `${Math.round(value)}°`;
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

    const time = new Date().toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
    return `UPDATED ${time}`;
  }, [currentWeather]);

  const value: WeatherContextValue = {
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
    pinnedCitiesLoading,
    pinnedCitiesError,
    updatingPinnedCityId,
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
  };

  return <WeatherContext.Provider value={value}>{children}</WeatherContext.Provider>;
}

export function useWeather() {
  const context = useContext(WeatherContext);

  if (!context) {
    throw new Error('useWeather must be used inside WeatherProvider');
  }

  return context;
}
