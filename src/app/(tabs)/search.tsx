import React from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SearchView } from '../../features/city-search/SearchView';
import { useWeather } from '../../shared/context/WeatherContext';
import { colors } from '../../shared/theme/colors';
import { radii, spacing, typography } from '../../shared/theme/typography';

export default function SearchRoute() {
  const {
    pinnedCities,
    togglePin,
    selectCity,
    selectCoordinates,
    prefs,
    formatTemp,
    pinnedCitiesLoading,
    pinnedCitiesError,
  } = useWeather();

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {pinnedCitiesLoading ? (
        <View style={styles.message}>
          <ActivityIndicator color={colors.accentSun} />
          <Text style={styles.messageText}>Loading pinned cities...</Text>
        </View>
      ) : null}

      {pinnedCitiesError ? (
        <View style={[styles.message, styles.errorMessage]}>
          <Text style={styles.messageText}>{pinnedCitiesError}</Text>
        </View>
      ) : null}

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
    gap: spacing.md,
  },
  message: {
    backgroundColor: '#364152',
    borderRadius: radii.md,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  errorMessage: {
    borderWidth: 1,
    borderColor: colors.alertCrimson,
  },
  messageText: {
    ...typography.bodySm,
    color: colors.textCloud,
  },
});
