import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

import { colors } from '../../shared/theme/colors';
import { radii } from '../../shared/theme/typography';
import { SavedCity } from '../../shared/types/weather';
import {
  SUGGESTED_CITIES,
  CitySearchPreview,
  mapIconCodeToVector,
} from '../../shared/services/weatherHelpers';

interface PinnedLocationsProps {
  pinnedCities: CitySearchPreview[];
  unit: 'C' | 'F';
  onTogglePin: (city: CitySearchPreview) => void;
  onSelectCity: (city: SavedCity) => void;
  onSelectSuggested: (cityName: string) => void;
  formatTemp: (celsius: number) => string;
}

export function PinnedLocations({
  pinnedCities,
  unit,
  onTogglePin,
  onSelectCity,
  onSelectSuggested,
  formatTemp,
}: PinnedLocationsProps) {
  const [isEditingPins, setIsEditingPins] = useState(false);

  return (
    <>
      <View style={styles.pinnedHeaderRow}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Ionicons name="bookmark-outline" size={18} color="#1E293B" />
          <Text style={styles.pinnedHeaderTitle}>Pinned Locations</Text>
          <View style={styles.countCircle}>
            <Text style={styles.countText}>{pinnedCities.length}</Text>
          </View>
        </View>

        {pinnedCities.length > 0 && (
          <Pressable
            onPress={() => setIsEditingPins((prev) => !prev)}
            accessibilityRole="button"
            accessibilityLabel={isEditingPins ? 'Done editing pins' : 'Edit pinned locations'}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}
          >
            <Text style={styles.editLabel}>{isEditingPins ? 'Done' : 'Edit'}</Text>
            <Ionicons name="options-outline" size={15} color="#1E293B" />
          </Pressable>
        )}
      </View>

      {pinnedCities.length === 0 ? (
        <>
          <View style={styles.emptyCard}>
            <View style={styles.bookmarkBadge}>
              <Ionicons name="bookmark-outline" size={24} color={colors.accentSun} />
            </View>
            <Text style={styles.emptyTitle}>No Pinned Locations</Text>
            <Text style={styles.emptyDesc}>
              Search for a city above and tap {"'+ Pin'"} to save it here for fast access.
            </Text>
          </View>

          <View style={{ gap: 12 }}>
            <View style={styles.suggestedTitleRow}>
              <Ionicons name="compass-outline" size={16} color="#1E293B" />
              <Text style={styles.suggestedTitle}>Suggested Cities</Text>
            </View>

            <View style={styles.suggestedWrap}>
              {SUGGESTED_CITIES.map((city) => (
                <Pressable
                  key={city.id}
                  onPress={() => onSelectSuggested(city.name)}
                  accessibilityRole="button"
                  accessibilityLabel={`Search ${city.name}, ${city.region}`}
                  style={styles.suggestedPill}
                >
                  <Text style={styles.plusIcon}>+</Text>
                  <Text style={styles.suggestedText}>
                    {city.name}, {city.region}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </>
      ) : (
        <View style={{ gap: 12 }}>
          {pinnedCities.map((city) => {
            const iconName = mapIconCodeToVector(city.iconCode);
            const tempVal = Math.round(
              unit === 'C' ? city.tempCelsius : (city.tempCelsius * 9) / 5 + 32
            );
            const isRainy = city.precipChancePercent >= 50;

            return (
              <Pressable
                key={city.id}
                onPress={() => onSelectCity(city)}
                style={styles.pinnedCard}
              >
                <View style={styles.pinnedTopRow}>
                  <View style={{ flex: 1, paddingRight: 8 }}>
                    <Text style={styles.pinnedCityName} numberOfLines={1}>
                      {city.name}, {city.region}
                    </Text>
                    <Text style={styles.pinnedTimeText}>{city.localTimeText}</Text>
                  </View>

                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <Text style={styles.pinnedTempNumber}>
                      {tempVal}
                      <Text style={styles.pinnedTempUnit}>°{unit}</Text>
                    </Text>

                    <Pressable
                      onPress={() => onTogglePin(city)}
                      accessibilityRole="button"
                      accessibilityLabel={`Remove ${city.name} from pinned locations`}
                      hitSlop={10}
                    >
                      <Ionicons
                        name={isEditingPins ? 'trash-outline' : 'ellipsis-horizontal'}
                        size={18}
                        color={isEditingPins ? colors.alertCrimson : colors.textMist}
                      />
                    </Pressable>
                  </View>
                </View>

                <View style={styles.pinnedStrip}>
                  <View style={styles.pinnedCondGroup}>
                    <MaterialCommunityIcons
                      name={iconName}
                      size={20}
                      color={iconName === 'weather-sunny' ? colors.accentSun : colors.textCloud}
                    />
                    <Text style={styles.pinnedCondText} numberOfLines={1}>
                      {city.conditionText}
                    </Text>
                  </View>

                  <View style={styles.pinnedRangeGroup}>
                    <Text style={styles.pinnedRangeText}>H: {formatTemp(city.highCelsius)}</Text>
                    <Text style={styles.pinnedSlash}>/</Text>
                    <Text style={styles.pinnedRangeText}>L: {formatTemp(city.lowCelsius)}</Text>
                  </View>

                  <Text
                    style={[
                      styles.pinnedMetricText,
                      isRainy && { color: colors.accentSun },
                    ]}
                  >
                    {isRainy
                      ? `${city.precipChancePercent}% Rain`
                      : `Wind ${city.windSpeedKmh} km/h`}
                  </Text>
                </View>
              </Pressable>
            );
          })}

          <View style={styles.swipeHintRow}>
            <Ionicons name="swap-horizontal-outline" size={15} color="#1E293B" />
            <Text style={styles.swipeHintText}>
              Swipe left on any card to remove or reorder
            </Text>
          </View>
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  pinnedHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pinnedHeaderTitle: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 18,
    color: '#1E293B',
  },
  countCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#3B4656',
    justifyContent: 'center',
    alignItems: 'center',
  },
  countText: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 11,
    color: colors.textCloud,
  },
  editLabel: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 14,
    color: '#1E293B',
  },
  emptyCard: {
    backgroundColor: '#3B4656',
    borderRadius: radii.lg,
    paddingVertical: 32,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  bookmarkBadge: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: 'rgba(253, 184, 19, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  emptyTitle: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 17,
    color: colors.textCloud,
    marginBottom: 6,
  },
  emptyDesc: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 13,
    lineHeight: 19,
    color: colors.textMist,
    textAlign: 'center',
  },
  suggestedTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  suggestedTitle: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 15,
    color: '#1E293B',
  },
  suggestedWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  suggestedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3B4656',
    borderRadius: radii.full,
    paddingVertical: 10,
    paddingHorizontal: 16,
    gap: 6,
  },
  plusIcon: { color: colors.accentSun, fontSize: 15, fontWeight: '700' },
  suggestedText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 13,
    color: colors.textCloud,
  },
  pinnedCard: {
    backgroundColor: '#3B4656',
    borderRadius: radii.lg,
    padding: 16,
    gap: 12,
  },
  pinnedTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  pinnedCityName: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 19,
    color: colors.textCloud,
  },
  pinnedTimeText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 12,
    color: colors.accentSun,
    marginTop: 2,
  },
  pinnedTempNumber: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 30,
    color: colors.textCloud,
  },
  pinnedTempUnit: { fontSize: 22, color: colors.accentSun },
  pinnedStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#313B49',
    borderRadius: radii.md,
    paddingVertical: 10,
    paddingHorizontal: 12,
    gap: 8,
  },
  pinnedCondGroup: {
    flex: 1.2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pinnedCondText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 12,
    color: colors.textCloud,
    flexShrink: 1,
  },
  pinnedRangeGroup: {
    flex: 1.1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  pinnedRangeText: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 12,
    color: colors.textMist,
  },
  pinnedSlash: { color: 'rgba(226, 232, 240, 0.35)', fontSize: 13 },
  pinnedMetricText: {
    flex: 0.95,
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 12,
    color: colors.textCloud,
    textAlign: 'right',
  },
  swipeHintRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 4,
  },
  swipeHintText: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 12,
    color: '#1E293B',
  },
});
