import React, { createContext, useContext, useState, useMemo, useEffect } from 'react';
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
import { supabase } from '../config/supabase';
import { useAuth } from './AuthContext';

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
  const { user } = useAuth();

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

  useEffect(() => {
  const loadPinnedCities = async () => {
    if (!user) {
      setPinnedCities([]);
      return;
    }

    const { data, error } = await supabase
      .from('saved_cities')
      .select('*')
      .eq('user_id', user.id);

    if (error) {
      console.error('Error loading saved cities:', error.message);
      return;
    }

    //MAP IT ALL MUAHAHAHAHAHAHAWHAHA
   //its really late and im losing it
    const cities: CitySearchPreview[] = data.map((city) => ({
  id: city.city_id,
  name: city.city_name,
  coordinates: {
    latitude: city.latitude,
    longitude: city.longitude,
  },
  region: city.region,
  countyOrState: city.county_or_state,
  localTimeText: city.local_time_text,
  tempCelsius: city.temp_celsius,
  feelsLikeCelsius: city.feels_like_celsius,
  highCelsius: city.high_celsius,
  lowCelsius: city.low_celsius,
  conditionText: city.condition_text,
  iconCode: city.icon_code,
  precipChancePercent: city.precip_chance_percent,
  windSpeedKmh: city.wind_speed_kmh,
}));

setPinnedCities(cities);
  };

  loadPinnedCities();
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
  const alreadyPinned = pinnedCities.some(
    (item) => item.id === city.id
  );

  if (user) {
    if (alreadyPinned) {
      const { error } = await supabase
        .from('saved_cities')
        .delete()
        .eq('user_id', user.id)
        .eq('city_id', city.id);

      if (error) {
        console.error('Error removing saved city:', error.message);
        return;
      }
    } else {
      //Welcome to the biggest insert statement you've ever seen
      const { error } = await supabase
  .from('saved_cities')
  .insert({
    user_id: user.id,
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
  });

      if (error) {
        console.error('Error saving city:', error.message);
        return;
      }
    }
  }

  // Only update the state if the database operations go through
  setPinnedCities((prev) =>
    alreadyPinned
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