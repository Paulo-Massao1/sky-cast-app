import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

import { colors } from '@/shared/theme/colors';
import { radii } from '@/shared/theme/typography';
import { SavedCity } from '@/shared/types/weather';
import { CitySearchPreview, mapIconCodeToVector } from '@/shared/services/weatherHelpers';

interface SearchResultsListProps {
  results: CitySearchPreview[];
  pinnedIds: Set<string>;
  onTogglePin: (city: CitySearchPreview) => void | Promise<void>;
  onSelectCity: (city: SavedCity) => void;
  onClearSearch: () => void;
  formatTemp: (celsius: number) => string;
}

export function SearchResultsList({
  results,
  pinnedIds,
  onTogglePin,
  onSelectCity,
  onClearSearch,
  formatTemp,
}: SearchResultsListProps) {
  const topMatch = results[0];
  const otherLocations = results.slice(1);

  if (!topMatch) return null;

  return (
    <View style={styles.resultsSection}>
      {/* Meta Header */}
      <View style={styles.resultsHeaderRow}>
        <View style={styles.resultsTitleGroup}>
          <Ionicons name="list-outline" size={18} color="#1E293B" />
          <Text style={styles.resultsTitle}>{'Search\nResults'}</Text>
        </View>

        <View style={styles.matchesBadge}>
          <Text style={styles.matchesText}>
            {results.length}{'\n'}Matches
          </Text>
        </View>

        <Pressable onPress={onClearSearch} accessibilityRole="button" accessibilityLabel="Clear search">
          <Text style={styles.eraseText}>Erase or tap × to{'\n'}return</Text>
        </Pressable>
      </View>

      {/* Top Match Card */}
      <View style={styles.topMatchCard}>
        <View style={styles.topMatchTopRow}>
          <View style={{ flex: 1, paddingRight: 8 }}>
            <View style={styles.badgeRow}>
              <View style={styles.topMatchBadge}>
                <Text style={styles.topMatchBadgeText}>TOP MATCH</Text>
              </View>
              <Text style={styles.countyText} numberOfLines={1}>
                {topMatch.countyOrState}
              </Text>
            </View>

            <Text style={styles.topCityTitle} numberOfLines={1}>
              {topMatch.name}, {topMatch.region}
            </Text>

            <View style={styles.localTimeRow}>
              <Ionicons name="time-outline" size={13} color={colors.accentSun} />
              <Text style={styles.localTimeText}>{topMatch.localTimeText}</Text>
            </View>
          </View>

          <View style={{ alignItems: 'flex-end' }}>
            <Text style={styles.topTempText}>{formatTemp(topMatch.tempCelsius)}</Text>
            <Text style={styles.feelsLikeText}>
              Feels like {formatTemp(topMatch.feelsLikeCelsius)}
            </Text>
          </View>
        </View>

        {/* Telemetry Strip */}
        <View style={styles.telemetryStrip}>
          <View style={styles.telemetryLeft}>
            <MaterialCommunityIcons
              name={mapIconCodeToVector(topMatch.iconCode)}
              size={22}
              color={colors.accentSun}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.telemetryBold} numberOfLines={1}>
                {topMatch.conditionText}
              </Text>
              <Text style={styles.telemetrySub}>
                H: {formatTemp(topMatch.highCelsius)} · L: {formatTemp(topMatch.lowCelsius)}
              </Text>
            </View>
          </View>

          <View style={styles.stripDivider} />

          <View style={styles.telemetryMid}>
            <Ionicons name="water-outline" size={16} color={colors.accentSun} />
            <View>
              <Text style={styles.telemetryYellow}>{topMatch.precipChancePercent}%</Text>
              <Text style={styles.telemetryYellow}>Rain</Text>
            </View>
          </View>

          <View style={styles.stripDivider} />

          <View style={styles.telemetryRight}>
            <Text style={styles.telemetryBold}>Wind {topMatch.windSpeedKmh}</Text>
            <Text style={styles.telemetrySub}>km/h</Text>
          </View>
        </View>

        {/* Actions */}
        <View style={styles.actionRow}>
          <Pressable
            onPress={() => onSelectCity(topMatch)}
            accessibilityRole="button"
            accessibilityLabel={`View full forecast for ${topMatch.name}`}
            style={styles.viewForecastBtn}
          >
            <Ionicons name="eye-outline" size={17} color="#1E293B" />
            <Text style={styles.viewForecastText}>View Full Forecast</Text>
          </Pressable>

          <Pressable
            onPress={() => void onTogglePin(topMatch)}
            accessibilityRole="button"
            accessibilityLabel={pinnedIds.has(topMatch.id) ? 'Unpin location' : 'Pin location'}
            style={[
              styles.pinBtn,
              pinnedIds.has(topMatch.id) && styles.pinBtnActive,
            ]}
          >
            <Ionicons
              name={pinnedIds.has(topMatch.id) ? 'bookmark' : 'bookmark-outline'}
              size={16}
              color={pinnedIds.has(topMatch.id) ? '#1E293B' : colors.accentSun}
            />
            <Text
              style={[
                styles.pinBtnText,
                pinnedIds.has(topMatch.id) && { color: '#1E293B' },
              ]}
            >
              {pinnedIds.has(topMatch.id) ? 'Pinned' : '+ Pin'}
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Other Locations */}
      {otherLocations.length > 0 && (
        <View style={{ gap: 10 }}>
          <Text style={styles.otherSectionLabel}>OTHER LOCATIONS</Text>
          {otherLocations.map((loc) => {
            const pinned = pinnedIds.has(loc.id);
            const iconName = mapIconCodeToVector(loc.iconCode);
            return (
              <Pressable
                key={loc.id}
                onPress={() => onSelectCity(loc)}
                style={styles.otherCard}
              >
                <View style={styles.otherIconWrap}>
                  <MaterialCommunityIcons
                    name={iconName}
                    size={20}
                    color={iconName === 'weather-sunny' ? colors.accentSun : colors.textCloud}
                  />
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={styles.otherTitle} numberOfLines={1}>
                    {loc.name}, {loc.region}
                  </Text>
                  <Text style={styles.otherSubtitle} numberOfLines={1}>
                    {loc.countyOrState} · {loc.conditionText}
                  </Text>
                </View>

                <Text style={styles.otherTempText}>{formatTemp(loc.tempCelsius)}</Text>

                <Pressable
                  onPress={(event) => {
                    event.stopPropagation();
                    void onTogglePin(loc);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={pinned ? `Unpin ${loc.name}` : `Pin ${loc.name}`}
                  style={[
                    styles.otherPinCircle,
                    pinned && { backgroundColor: colors.accentSun },
                  ]}
                >
                  <Ionicons
                    name={pinned ? 'checkmark' : 'add'}
                    size={18}
                    color={pinned ? '#1E293B' : colors.textCloud}
                  />
                </Pressable>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  resultsSection: { gap: 14 },
  resultsHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  resultsTitleGroup: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  resultsTitle: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 17,
    lineHeight: 20,
    color: '#1E293B',
  },
  matchesBadge: {
    backgroundColor: '#3B4656',
    borderRadius: radii.md,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  matchesText: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 11,
    lineHeight: 14,
    color: colors.accentSun,
  },
  eraseText: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 11,
    lineHeight: 15,
    color: '#1E293B',
  },
  topMatchCard: {
    backgroundColor: '#3B4656',
    borderRadius: radii.lg,
    padding: 16,
    borderWidth: 1.5,
    borderColor: colors.accentSun,
    gap: 14,
  },
  topMatchTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  topMatchBadge: {
    backgroundColor: colors.accentSun,
    borderRadius: radii.full,
    paddingVertical: 3,
    paddingHorizontal: 9,
  },
  topMatchBadgeText: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 10,
    color: '#1E293B',
  },
  countyText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 12,
    color: colors.textMist,
  },
  topCityTitle: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 20,
    color: colors.textCloud,
    marginBottom: 4,
  },
  localTimeRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  localTimeText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 12,
    color: colors.accentSun,
  },
  topTempText: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 32,
    color: colors.accentSun,
  },
  feelsLikeText: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 11,
    color: colors.textMist,
  },
  telemetryStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#313B49',
    borderRadius: radii.md,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  telemetryLeft: { flex: 1.4, flexDirection: 'row', alignItems: 'center', gap: 8 },
  telemetryMid: { flex: 0.9, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 },
  telemetryRight: { flex: 0.9, alignItems: 'flex-end' },
  stripDivider: {
    width: 1,
    height: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginHorizontal: 6,
  },
  telemetryBold: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 12,
    color: colors.textCloud,
  },
  telemetrySub: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 11,
    color: colors.textMist,
  },
  telemetryYellow: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 12,
    color: colors.accentSun,
  },
  actionRow: { flexDirection: 'row', gap: 10 },
    viewForecastBtn: {
    flex: 1,
    backgroundColor: colors.accentSun,
    borderRadius: radii.md,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  viewForecastText: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 14,
    color: '#1E293B',
  },
  pinBtn: {
    backgroundColor: '#485466',
    borderRadius: radii.md,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  pinBtnActive: { backgroundColor: colors.accentSun },
  pinBtnText: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 14,
    color: colors.textCloud,
  },
  otherSectionLabel: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 12,
    letterSpacing: 0.8,
    color: '#1E293B',
  },
  otherCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3B4656',
    borderRadius: radii.lg,
    padding: 14,
    gap: 12,
  },
  otherIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#485466',
    justifyContent: 'center',
    alignItems: 'center',
  },
  otherTitle: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 15,
    color: colors.textCloud,
  },
  otherSubtitle: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 12,
    color: colors.textMist,
    marginTop: 2,
  },
  otherTempText: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 20,
    color: colors.accentSun,
  },
  otherPinCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#485466',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
