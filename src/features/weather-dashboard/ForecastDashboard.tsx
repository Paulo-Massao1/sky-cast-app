import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

import { colors } from '@/shared/theme/colors';
import { radii, typography } from '@/shared/theme/typography';
import { mapIconCodeToVector } from '@/shared/services/weatherHelpers';
import { useWeather } from '@/shared/context/WeatherContext';
import FiveDayForecastCard from '@/features/forecast/fiveDayForecast';

export function ForecastDashboard() {
  const {
    currentWeather,
    hourly,
    daily,
    forecastLoading,
    forecastError,
    prefs,
    formatTemp,
    formatWind,
    formatPressure,
    formatPrecip,
  } = useWeather();

  if (!currentWeather) return null;

  const unit = prefs.tempUnit;
  const todayForecast = daily[0];

  return (
    <>
      {/* Hero Weather Card */}
      <View style={styles.card}>
        <View style={styles.heroMainRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroTemp}>
              {formatTemp(currentWeather.temperatureCelsius)}{unit}
            </Text>
            <Text style={[typography.headlineSm, { marginTop: 2, marginBottom: 14 }]}>
              {currentWeather.condition.description}
            </Text>

            <View style={styles.heroMetaRow}>
              <View>
                <Text style={typography.bodySm}>Feels like</Text>
                <Text style={[typography.bodyMd, { color: colors.textCloud, fontWeight: '600' }]}>
                  {formatTemp(currentWeather.feelsLikeCelsius ?? currentWeather.temperatureCelsius)}{unit}
                </Text>
              </View>
              {todayForecast && (
                <>
                  <View>
                    <Text style={typography.bodySm}>H:</Text>
                    <Text style={[typography.bodyMd, { color: colors.textCloud, fontWeight: '600' }]}>
                      {formatTemp(todayForecast.highCelsius)}{unit}
                    </Text>
                  </View>
                  <View>
                    <Text style={typography.bodySm}>L:</Text>
                    <Text style={[typography.bodyMd, { color: colors.textCloud, fontWeight: '600' }]}>
                      {formatTemp(todayForecast.lowCelsius)}{unit}
                    </Text>
                  </View>
                </>
              )}
            </View>
          </View>

          <MaterialCommunityIcons
            name={mapIconCodeToVector(currentWeather.condition.iconCode)}
            size={84}
            color={colors.accentSun}
          />
        </View>
      </View>

      {/* Hourly Trajectory */}
      {hourly.length > 0 && (
        <View>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionTitleGroup}>
              <Ionicons name="time-outline" size={16} color={colors.accentSun} />
              <Text style={[typography.labelMd, { color: colors.textCloud }]}>
                HOURLY TRAJECTORY
              </Text>
            </View>
            <Text style={[typography.bodySm, { color: colors.textCloud, opacity: 0.85 }]}>
              Next 18 Hours
            </Text>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.hourlyScroll}
          >
            {hourly.map((item) => {
              const iconName = mapIconCodeToVector(item.condition.iconCode);
              return (
                <View
                  key={item.time}
                  style={[styles.hourlyCard, item.isNow && styles.hourlyCardNow]}
                >
                  <Text
                    style={[
                      typography.labelSm,
                      { color: item.isNow ? colors.accentSun : colors.textMist },
                    ]}
                  >
                    {item.time}
                  </Text>

                  <MaterialCommunityIcons
                    name={iconName}
                    size={22}
                    color={iconName === 'weather-sunny' ? colors.accentSun : colors.textCloud}
                  />

                  <Text style={typography.headlineSm}>
                    {formatTemp(item.temperatureCelsius)}
                  </Text>

                  <Text
                    style={[
                      typography.labelSm,
                      { color: item.isNow ? colors.accentSun : colors.textMist },
                    ]}
                  >
                    {item.precipChancePercent}%
                  </Text>
                </View>
              );
            })}
          </ScrollView>
        </View>
      )}

      {/* 5-Day Forecast Feature */}
      <FiveDayForecastCard
        daily={daily}
        formatTemp={formatTemp}
        isLoading={forecastLoading}
        error={forecastError}
      />

      {/* Atmospheric Details Grid */}
      <View style={styles.detailsGrid}>
        <View style={styles.detailCard}>
          <View style={styles.detailHeader}>
            <Ionicons name="water-outline" size={15} color={colors.accentSun} />
            <Text style={typography.labelSm}>HUMIDITY</Text>
          </View>
          <Text style={typography.headlineMd}>{currentWeather.humidityPercent}%</Text>
          <Text style={typography.bodySm}>
            {currentWeather.humidityPercent > 70 ? 'High moisture' : 'Comfortable'}
          </Text>
        </View>

        <View style={styles.detailCard}>
          <View style={styles.detailHeader}>
            <MaterialCommunityIcons name="weather-windy" size={16} color={colors.accentSun} />
            <Text style={typography.labelSm}>WIND VELOCITY</Text>
          </View>
          <Text style={typography.headlineMd}>
            {formatWind(currentWeather.windSpeedMetresPerSecond)}
          </Text>
          <Text style={typography.bodySm}>Live surface speed</Text>
        </View>

        <View style={styles.detailCard}>
          <View style={styles.detailHeader}>
            <MaterialCommunityIcons name="gauge" size={16} color={colors.accentSun} />
            <Text style={typography.labelSm}>PRESSURE</Text>
          </View>
          <Text style={typography.headlineMd}>
            {formatPressure(currentWeather.pressureHpa ?? 1013)}
          </Text>
          <Text style={typography.bodySm}>Barometric</Text>
        </View>

        <View style={styles.detailCard}>
          <View style={styles.detailHeader}>
            <Ionicons name="rainy-outline" size={15} color={colors.accentSun} />
            <Text style={typography.labelSm}>PRECIPITATION</Text>
          </View>
          <Text style={typography.headlineMd}>
            {formatPrecip(currentWeather.precipMm ?? 0)}
          </Text>
          <Text style={typography.bodySm}>Last 1 hour</Text>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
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
  heroMainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroTemp: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 52,
    lineHeight: 58,
    letterSpacing: -1.5,
    color: colors.textCloud,
  },
  heroMetaRow: { flexDirection: 'row', gap: 22 },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitleGroup: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  hourlyScroll: { gap: 10 },
  hourlyCard: {
    width: 78,
    backgroundColor: '#364152',
    borderRadius: radii.md,
    paddingVertical: 14,
    alignItems: 'center',
    gap: 10,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  hourlyCardNow: { borderColor: colors.accentSun },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  detailCard: {
    width: '48.2%',
    backgroundColor: '#364152',
    borderRadius: radii.lg,
    padding: 16,
    gap: 6,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 16,
    elevation: 6,
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
