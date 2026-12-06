import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { SearchView } from '../../features/city-search/SearchView';
import { useWeather } from '../../shared/context/WeatherContext';
import { spacing } from '../../shared/theme/typography';

export default function SearchRoute() {
  const {
    pinnedCities,
    togglePin,
    selectCity,
    selectCoordinates,
    prefs,
    formatTemp,
  } = useWeather();

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <SearchView
        pinnedCities={pinnedCities}
        onTogglePin={togglePin}
        onSelectCity={selectCity}
        onSelectCoordinates={selectCoordinates}
        formatTemp={formatTemp}
        unit={prefs.tempUnit}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.md,
    paddingBottom: 32,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
});
