import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';

import CitySearch from './CitySearch';
import { PinnedLocations } from './PinnedLocations';
import type { Coordinates, SavedCity } from '@/shared/types/weather';
import type { CitySearchPreview } from '@/shared/services/weatherHelpers';

interface SearchViewProps {
  pinnedCities: CitySearchPreview[];
  onTogglePin: (city: CitySearchPreview) => void | Promise<void>;
  onSelectCity: (city: SavedCity) => void;
  onSelectCoordinates: (coords: Coordinates) => void;
  formatTemp: (celsius: number) => string;
  unit?: 'C' | 'F';
}

export function SearchView({
  pinnedCities,
  onTogglePin,
  onSelectCity,
  onSelectCoordinates,
  formatTemp,
  unit = 'C',
}: SearchViewProps) {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <View style={styles.container}>
      <CitySearch
        onCitySelect={onSelectCoordinates}
        pinnedCities={pinnedCities}
        onTogglePin={onTogglePin}
        unit={unit}
        externalQuery={searchQuery}
        onQueryChange={setSearchQuery}
      />

      {searchQuery.trim().length === 0 && (
        <PinnedLocations
          pinnedCities={pinnedCities}
          unit={unit}
          onTogglePin={onTogglePin}
          onSelectCity={onSelectCity}
          onSelectSuggested={setSearchQuery}
          formatTemp={formatTemp}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 18 },
});
