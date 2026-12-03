import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

import { colors } from '../theme/colors';
import { radii, } from '../theme/typography';
import { SavedCity } from '../types/weather';
import {
  SUGGESTED_CITIES,
  CitySearchPreview,
  searchCitiesWithPreviews,
  mapIconCodeToVector,
} from '../services/weatherApi';

interface SearchViewProps {
  pinnedCities: CitySearchPreview[];
  onTogglePin: (city: CitySearchPreview) => void;
  onSelectCity: (city: SavedCity) => void;
  unit?: 'C' | 'F';
}

export function SearchView({
  pinnedCities,
  onTogglePin,
  onSelectCity,
  unit = 'C',
}: SearchViewProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<CitySearchPreview[]>([]);
  const [searching, setSearching] = useState(false);
  const [isEditingPins, setIsEditingPins] = useState(false);

  const formatTemp = (celsius: number) => {
    const val = unit === 'C' ? celsius : (celsius * 9) / 5 + 32;
    return `${Math.round(val)}°${unit}`;
  };

  const isPinned = (id: string) => pinnedCities.some((c) => c.id === id);

  const handleQueryChange = (text: string) => {
    setQuery(text);
    if (text.trim().length < 2) {
      setResults([]);
      setSearching(false);
    } else {
      setSearching(true);
    }
  };

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) return;

    let ignore = false;
    const timeout = setTimeout(async () => {
      try {
        const matches = await searchCitiesWithPreviews(trimmed);
        if (!ignore) {
          setResults(matches);
        }
      } finally {
        if (!ignore) {
          setSearching(false);
        }
      }
    }, 350);

    return () => {
      ignore = true;
      clearTimeout(timeout);
    };
  }, [query]);

  const isAfterSearch = query.trim().length > 0;
  const topMatch = results[0];
  const otherLocations = results.slice(1);

  return (
    <View style={styles.container}>
      {/* Search Bar */}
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
            style={styles.clearBtn}>
            <Ionicons name="close" size={14} color={colors.accentSun} />
          </Pressable>
        )}
        <Ionicons name="mic-outline" size={19} color={colors.accentSun} />
      </View>

      {isAfterSearch ? (
        /* ================= STATE 2: AFTER SEARCH ================= */
        <View style={styles.resultsSection}>
          {/* Search Results Meta Header */}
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

            <Pressable onPress={() => setQuery('')}>
              <Text style={styles.eraseText}>
                Erase or tap × to{'\n'}return
              </Text>
            </Pressable>
          </View>

          {searching && (
            <ActivityIndicator color="#364152" style={{ marginVertical: 28 }} />
          )}

          {!searching && topMatch && (
            <>
              {/* TOP MATCH CARD */}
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
                    <Text style={styles.topTempText}>
                      {formatTemp(topMatch.tempCelsius)}
                    </Text>
                    <Text style={styles.feelsLikeText}>
                      Feels like {formatTemp(topMatch.feelsLikeCelsius)}
                    </Text>
                  </View>
                </View>

                {/* Inner Dark Telemetry Strip */}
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

                {/* Bottom Action Buttons */}
                <View style={styles.actionRow}>
                  <Pressable
                    onPress={() => onSelectCity(topMatch)}
                    style={styles.viewForecastBtn}
                  >
                    <Ionicons name="eye-outline" size={17} color="#1E293B" />
                    <Text style={styles.viewForecastText}>View Full Forecast</Text>
                  </Pressable>

                  <Pressable
                    onPress={() => onTogglePin(topMatch)}
                    accessibilityRole="button"
                    accessibilityLabel={isPinned(topMatch.id) ? 'Unpin location' : 'Pin location'}
                    style={[
                      styles.pinBtn,
                      isPinned(topMatch.id) && styles.pinBtnActive,
                    ]}
                  >
                    <Ionicons
                      name={isPinned(topMatch.id) ? 'bookmark' : 'bookmark-outline'}
                      size={16}
                      color={isPinned(topMatch.id) ? '#1E293B' : colors.accentSun}
                    />
                    <Text
                      style={[
                        styles.pinBtnText,
                        isPinned(topMatch.id) && { color: '#1E293B' },
                      ]}
                    >
                      {isPinned(topMatch.id) ? 'Pinned' : '+ Pin'}
                    </Text>
                  </Pressable>
                </View>
              </View>

              {/* OTHER LOCATIONS */}
              {otherLocations.length > 0 && (
                <View style={{ gap: 10 }}>
                  <Text style={styles.otherSectionLabel}>OTHER LOCATIONS</Text>

                  {otherLocations.map((loc) => {
                    const pinned = isPinned(loc.id);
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

                        <Text style={styles.otherTempText}>
                          {formatTemp(loc.tempCelsius)}
                        </Text>

                        <Pressable
                          onPress={() => onTogglePin(loc)}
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
            </>
          )}
        </View>
      ) : (
        /* ================= STATE 1 & STATE 3: BEFORE SEARCH ================= */
        <>
          {/* Header Row: Pinned Locations + Counter + Edit Toggle */}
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
                style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}
              >
                <Text style={styles.editLabel}>
                  {isEditingPins ? 'Done' : 'Edit'}
                </Text>
                <Ionicons name="options-outline" size={15} color="#1E293B" />
              </Pressable>
            )}
          </View>

          {pinnedCities.length === 0 ? (
            /* STATE 1: EMPTY PINNED CARD + SUGGESTED CITIES */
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
                      onPress={() => handleQueryChange(city.name)}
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
            /* STATE 3: PINNED LOCATIONS CARDS LIST */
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
                    {/* Top Row */}
                    <View style={styles.pinnedTopRow}>
                      <View style={{ flex: 1, paddingRight: 8 }}>
                        <Text style={styles.pinnedCityName} numberOfLines={1}>
                          {city.name}, {city.region}
                        </Text>
                        <Text style={styles.pinnedTimeText}>
                          {city.localTimeText}
                        </Text>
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

                    {/* Recessed Bottom Strip */}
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
                        <Text style={styles.pinnedRangeText}>
                          H: {formatTemp(city.highCelsius)}
                        </Text>
                        <Text style={styles.pinnedSlash}>/</Text>
                        <Text style={styles.pinnedRangeText}>
                          L: {formatTemp(city.lowCelsius)}
                        </Text>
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

              {/* Footer Swipe Hint */}
              <View style={styles.swipeHintRow}>
                <Ionicons name="swap-horizontal-outline" size={15} color="#1E293B" />
                <Text style={styles.swipeHintText}>
                  Swipe left on any card to remove or reorder
                </Text>
              </View>
            </View>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 18 },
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
  pinnedHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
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
  pinnedHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  editLabel: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 14,
    color: '#1E293B',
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
  pinnedTempUnit: {
    fontSize: 22,
    color: colors.accentSun,
  },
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
  pinnedSlash: {
    color: 'rgba(226, 232, 240, 0.35)',
    fontSize: 13,
  },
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