import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { colors } from '../../shared/theme/colors';
import { radii, typography } from '../../shared/theme/typography';
import { useWeather } from '../../shared/context/WeatherContext';

export function DropdownHeader() {
  const router = useRouter();
  const { currentWeather, lastUpdated, selectedCoords, pinnedCities, selectCity, formatTemp } = useWeather();
  const [isOpen, setIsOpen] = useState(false);

  if (!currentWeather) return null;

  return (
    <View style={{ zIndex: 20 }}>
      <View style={styles.topStatusRow}>
        <Pressable
          onPress={() => setIsOpen((prev) => !prev)}
          accessibilityRole="button"
          accessibilityLabel={`Selected location ${currentWeather.cityName}. Tap to switch pinned cities.`}
          accessibilityState={{ expanded: isOpen }}
          style={[styles.locationPill, isOpen && styles.locationPillOpen]}
        >
          <Ionicons name="navigate-outline" size={15} color={colors.accentSun} />
          <Text style={[typography.bodyLg, { fontWeight: '600' }]}>
            {currentWeather.cityName}
          </Text>
          <Ionicons
            name={isOpen ? 'chevron-up' : 'chevron-down'}
            size={15}
            color={colors.accentSun}
          />
        </Pressable>

        <View style={styles.updatedPill}>
          <View style={styles.updatedDot} />
          <Text style={[typography.labelSm, { color: colors.textCloud }]}>
            Live
          </Text>
        </View>
      </View>

      {isOpen && (
        <View style={styles.dropdownMenu}>
          <Text style={[typography.labelSm, styles.dropdownHeader]}>
            PINNED LOCATIONS ({pinnedCities.length})
          </Text>

          {pinnedCities.length === 0 ? (
            <Text style={[typography.bodySm, styles.dropdownEmptyText]}>
              No pinned cities yet. Pin a city from Search to switch quickly.
            </Text>
          ) : (
            pinnedCities.map((city) => {
              const isCurrent = selectedCoords?.latitude === city.coordinates.latitude &&
                                selectedCoords?.longitude === city.coordinates.longitude;
              return (
                <Pressable
                  key={city.id}
                  onPress={() => {
                    setIsOpen(false);
                    selectCity(city);
                  }}
                  style={({ pressed }) => [
                    styles.dropdownItem,
                    isCurrent && styles.dropdownItemActive,
                    pressed && { opacity: 0.85 },
                  ]}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Ionicons
                      name={isCurrent ? 'checkmark-circle' : 'bookmark'}
                      size={16}
                      color={isCurrent ? colors.accentSun : colors.textMist}
                    />
                    <Text
                      style={[
                        typography.bodyMd,
                        {
                          color: isCurrent ? colors.accentSun : colors.textCloud,
                          fontWeight: isCurrent ? '600' : '400',
                        },
                      ]}
                    >
                      {city.name}, {city.region}
                    </Text>
                  </View>

                  <Text
                    style={[
                      typography.labelMd,
                      { color: isCurrent ? colors.accentSun : colors.textMist },
                    ]}
                  >
                    {formatTemp(city.tempCelsius)}
                  </Text>
                </Pressable>
              );
            })
          )}

          <Pressable
            onPress={() => {
              setIsOpen(false);
              router.navigate('/search');
            }}
            style={styles.dropdownFooterBtn}
          >
            <Ionicons name="search" size={14} color="#1E293B" />
            <Text style={styles.dropdownFooterText}>Search & Manage Cities</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  topStatusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  locationPill: {
    backgroundColor: '#364152',
    borderRadius: radii.full,
    paddingVertical: 8,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  locationPillOpen: { borderColor: colors.accentSun },
  updatedPill: {
    backgroundColor: '#364152',
    borderRadius: radii.full,
    paddingVertical: 6,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  updatedDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.accentSun,
  },
  dropdownMenu: {
    marginTop: 8,
    backgroundColor: '#364152',
    borderRadius: radii.lg,
    borderWidth: 1.5,
    borderColor: colors.accentSun,
    padding: 12,
    gap: 6,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.28,
    shadowRadius: 18,
    elevation: 10,
  },
  dropdownHeader: {
    color: colors.textMist,
    paddingHorizontal: 6,
    marginBottom: 4,
  },
  dropdownEmptyText: {
    color: colors.textMist,
    paddingHorizontal: 6,
    paddingVertical: 8,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: radii.md,
  },
  dropdownItemActive: { backgroundColor: 'rgba(253, 184, 19, 0.14)' },
  dropdownFooterBtn: {
    marginTop: 4,
    backgroundColor: colors.accentSun,
    borderRadius: radii.md,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  dropdownFooterText: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 13,
    color: '#1E293B',
  },
});