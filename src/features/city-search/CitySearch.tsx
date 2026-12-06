import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { searchCities } from './citySearchApi';
import type { City } from './types';
import { SearchResultsList } from './SearchResultsList';
import { fetchCurrentWeather } from '@/features/current-weather/currentWeatherApi';
import { fetchForecastData } from '@/features/forecast/forecastApi';
import { colors } from '@/shared/theme/colors';
import { radii } from '@/shared/theme/typography';
import type { Coordinates, SavedCity } from '@/shared/types/weather';
import type { CitySearchPreview } from '@/shared/services/weatherHelpers';

interface CitySearchProps {
  onCitySelect: (coordinates: Coordinates) => void;
  pinnedCities?: CitySearchPreview[];
  onTogglePin?: (city: CitySearchPreview) => void | Promise<void>;
  unit?: 'C' | 'F';
  externalQuery?: string;
  onQueryChange?: (text: string) => void;
}

export default function CitySearch({
  onCitySelect,
  pinnedCities = [],
  onTogglePin = () => {},
  unit = 'C',
  externalQuery,
  onQueryChange,
}: CitySearchProps) {
  const [internalQuery, setInternalQuery] = useState('');
  const query = externalQuery !== undefined ? externalQuery : internalQuery;

  const [results, setResults] = useState<CitySearchPreview[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const pinnedIds = useMemo(
    () => new Set(pinnedCities.map((c) => c.id)),
    [pinnedCities]
  );

  const formatTemp = (celsius: number) => {
    const val = unit === 'C' ? celsius : (celsius * 9) / 5 + 32;
    return `${Math.round(val)}°${unit}`;
  };

  const handleQueryChange = (text: string) => {
    if (onQueryChange) onQueryChange(text);
    setInternalQuery(text);

    if (text.trim().length < 2) {
      setResults([]);
      setSearching(false);
      setSearchError(
        text.trim().length === 1 ? 'Enter at least two characters.' : null
      );
    } else {
      setSearching(true);
      setSearchError(null);
    }
  };

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) return;

    let ignore = false;
    const controller = new AbortController();

    const timeout = setTimeout(async () => {
      try {
        setSearching(true);
        setSearchError(null);
        const geoMatches: City[] = await searchCities(trimmed);

        const enriched = await Promise.all(
          geoMatches.slice(0, 4).map(async (city) => {
            const coords: Coordinates = { latitude: city.lat, longitude: city.lon };
            const [current, forecast] = await Promise.all([
              fetchCurrentWeather(coords, controller.signal),
              fetchForecastData(coords, controller.signal).catch(() => ({
                hourly: [],
                daily: [],
              })),
            ]);

            const today = forecast.daily[0];
            const localTimeText = new Date().toLocaleTimeString('en-US', {
              hour: 'numeric',
              minute: '2-digit',
              hour12: true,
            });

            return {
              id: `${city.name.toLowerCase()}-${city.lat.toFixed(2)}-${city.lon.toFixed(2)}`,
              name: city.name,
              region: city.country,
              coordinates: coords,
              countyOrState: city.state ?? city.country,
              localTimeText: `Local time ${localTimeText}`,
              tempCelsius: current.temperatureCelsius,
              feelsLikeCelsius: current.temperatureCelsius,
              highCelsius: today?.highCelsius ?? current.temperatureCelsius,
              lowCelsius: today?.lowCelsius ?? current.temperatureCelsius,
              conditionText: current.condition.description,
              iconCode: current.condition.iconCode,
              precipChancePercent: today?.precipChancePercent ?? 0,
              windSpeedKmh: Math.round(current.windSpeedMetresPerSecond * 3.6),
            } satisfies CitySearchPreview;
          })
        );

        if (!ignore) {
          setResults(enriched);
          setSearchError(enriched.length === 0 ? 'No cities found.' : null);
        }
      } catch (error: unknown) {
        if (!ignore) {
          setResults([]);
          setSearchError(
            error instanceof Error && error.name === 'AbortError'
              ? null
              : 'Unable to search. Please try again.'
          );
        }
      } finally {
        if (!ignore) setSearching(false);
      }
    }, 350);

    return () => {
      ignore = true;
      controller.abort();
      clearTimeout(timeout);
    };
  }, [query]);

  const handleSelectSavedCity = (city: SavedCity) => {
    handleQueryChange('');
    onCitySelect(city.coordinates);
  };

  return (
    <View style={styles.wrapper}>
      {/* Original Mock Search Bar */}
      <View style={styles.searchBar}>
        <Ionicons name="search" size={18} color={colors.accentSun} />
        <TextInput
          value={query}
          onChangeText={handleQueryChange}
          placeholder="Search city, province, or airport..."
          placeholderTextColor="rgba(226, 232, 240, 0.55)"
          accessibilityLabel="Search for a city, province, or airport"
          style={styles.searchInput}
        />
        {query.length > 0 && (
          <Pressable
            onPress={() => handleQueryChange('')}
            accessibilityRole="button"
            accessibilityLabel="Clear search text"
            style={styles.clearBtn}
          >
            <Ionicons name="close" size={14} color={colors.accentSun} />
          </Pressable>
        )}
        <Ionicons name="mic-outline" size={19} color={colors.accentSun} />
      </View>

      {searchError ? (
        <Text accessibilityRole="alert" style={styles.errorText}>
          {searchError}
        </Text>
      ) : null}

      {/* Live Search Results (Top Match + Other Locations) */}
      {query.trim().length > 0 &&
        (searching ? (
          <ActivityIndicator color="#364152" style={{ marginVertical: 28 }} />
        ) : (
          <SearchResultsList
            results={results}
            pinnedIds={pinnedIds}
            onTogglePin={onTogglePin}
            onSelectCity={handleSelectSavedCity}
            onClearSearch={() => handleQueryChange('')}
            formatTemp={formatTemp}
          />
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: 18 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3B4656',
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 6,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    color: colors.textCloud,
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 15,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    borderRadius: radii.sm,
  },
  clearBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(253, 184, 19, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    color: '#7F1D1D',
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 13,
    textAlign: 'center',
  },
});
