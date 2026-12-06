import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { colors } from '../../shared/theme/colors';
import { spacing, radii, typography } from '../../shared/theme/typography';
import { POPULAR_CITIES } from '../../shared/services/weatherHelpers';
import { useWeather } from '../../shared/context/WeatherContext';

export function WeatherEmptyState() {
  const router = useRouter();
  const { selectCity } = useWeather();

  return (
    <>
      <View style={styles.card}>
        <View style={styles.emblemOuter}>
          <View style={styles.emblemInner}>
            <Ionicons name="globe-outline" size={34} color={colors.accentSun} />
          </View>
          <View style={styles.emblemBadge}>
            <View style={styles.emblemBadgeDot} />
          </View>
        </View>

        <Text style={[typography.headlineLg, styles.welcomeTitle]}>
          Welcome to SkyCast
        </Text>
        <Text style={[typography.bodyMd, styles.welcomeSubtitle]}>
          No location selected yet. Search for a city to see live weather conditions and forecasts.
        </Text>

        <Pressable
          onPress={() => router.navigate('/search')}
          accessibilityRole="button"
          accessibilityLabel="Search cities"
          style={({ pressed }) => [
            styles.searchCtaButton,
            pressed && { opacity: 0.9 },
          ]}
        >
          <Ionicons name="search" size={18} color="#1E293B" />
          <Text style={styles.searchCtaText}>Search Cities</Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        <View style={styles.sectionHeaderRow}>
          <View style={styles.sectionTitleGroup}>
            <Ionicons name="star-outline" size={15} color={colors.accentSun} />
            <Text style={[typography.labelMd, { color: colors.textCloud }]}>
              POPULAR LOCATIONS
            </Text>
          </View>
          <Text style={[typography.bodySm, { color: colors.textMist, opacity: 0.75 }]}>
            Quick Add
          </Text>
        </View>

        <View style={styles.cityGrid}>
          {POPULAR_CITIES.map((city) => (
            <Pressable
              key={city.id}
              onPress={() => selectCity(city)}
              accessibilityRole="button"
              accessibilityLabel={`Select ${city.name}, ${city.region}`}
              style={({ pressed }) => [
                styles.cityChip,
                pressed && { borderColor: colors.accentSun },
              ]}
            >
              <Text style={styles.cityPlus}>+</Text>
              <Text style={[typography.bodyMd, { color: colors.textCloud, fontWeight: '500' }]}>
                {city.name}, {city.region}
              </Text>
            </Pressable>
          ))}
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
  emblemOuter: {
    alignSelf: 'center',
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: 'rgba(253, 184, 19, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  emblemInner: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: 'rgba(253, 184, 19, 0.18)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emblemBadge: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.accentSun,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#364152',
  },
  emblemBadgeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: '#364152',
  },
  welcomeTitle: { textAlign: 'center', marginBottom: spacing.sm },
  welcomeSubtitle: {
    textAlign: 'center',
    color: colors.textMist,
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.sm,
  },
  searchCtaButton: {
    backgroundColor: colors.accentSun,
    borderRadius: radii.md,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.sm,
  },
  searchCtaText: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 15,
    color: '#1E293B',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitleGroup: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  cityGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  cityChip: {
    width: '48.3%',
    backgroundColor: '#434F63',
    borderRadius: radii.full,
    paddingVertical: 10,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  cityPlus: { color: colors.accentSun, fontSize: 16, fontWeight: '600' },
});
