import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';

import { colors } from '../../shared/theme/colors';
import { spacing, radii, typography } from '../../shared/theme/typography';
import { useWeather } from '../../shared/context/WeatherContext';
import { WeatherEmptyState } from '../../features/weather-dashboard/WeatherEmptyState';
import { DropdownHeader } from '../../features/weather-dashboard/DropdownHeader';
import { ForecastDashboard } from '../../features/weather-dashboard/ForecastDashboard';

export default function SkyCastScreen() {
  const { currentWeather, loading, refreshing, error, refreshWeather } = useWeather();

  return (
    <View style={styles.canvas}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          !currentWeather && !loading && { paddingTop: 44 },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          currentWeather ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={refreshWeather}
              tintColor={colors.textCloud}
            />
          ) : undefined
        }
      >
        {loading && (
          <View style={[styles.card, { alignItems: 'center', paddingVertical: 48, gap: 12 }]}>
            <ActivityIndicator size="large" color={colors.accentSun} />
            <Text style={typography.labelMd}>FETCHING LIVE WEATHER...</Text>
          </View>
        )}

        {!loading && error && (
          <View style={[styles.card, { borderColor: colors.alertCrimson, borderWidth: 1.5 }]}>
            <Text style={[typography.labelSm, { color: colors.alertCrimson, marginBottom: 4 }]}>
              ● API ERROR
            </Text>
            <Text style={typography.bodyMd}>{error}</Text>
          </View>
        )}

        {!loading && !currentWeather && <WeatherEmptyState />}

        {!loading && currentWeather && (
          <>
            <DropdownHeader />
            <ForecastDashboard />
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  canvas: { flex: 1, backgroundColor: '#6BBCE8' },
  content: {
    padding: spacing.md,
    paddingBottom: 32,
    gap: 18,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
  card: {
    backgroundColor: '#364152',
    borderRadius: radii.lg,
    padding: 20,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 16,
    elevation: 6,
  },
});
