import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

import { colors } from '../theme/colors';
import { spacing, radii, typography } from '../theme/typography';

export type TempUnit = 'C' | 'F';
export type WindUnit = 'mph' | 'km/h' | 'knots' | 'm/s';
export type PressureUnit = 'inHg' | 'hPa' | 'mbar';
export type PrecipUnit = 'in' | 'mm';

export interface UserPreferences {
  tempUnit: TempUnit;
  windUnit: WindUnit;
  pressureUnit: PressureUnit;
  precipUnit: PrecipUnit;
}

interface SettingsViewProps {
  prefs: UserPreferences;
  onChangePrefs: (updated: UserPreferences) => void;
}

export function SettingsView({ prefs, onChangePrefs }: SettingsViewProps) {
  const isMetric =
    prefs.tempUnit === 'C' &&
    prefs.windUnit === 'km/h' &&
    prefs.pressureUnit === 'hPa' &&
    prefs.precipUnit === 'mm';

  const update = <K extends keyof UserPreferences>(
    key: K,
    value: UserPreferences[K]
  ) => {
    onChangePrefs({ ...prefs, [key]: value });
  };

  return (
    <View style={styles.wrapper}>
      {/* Page Title Row */}
      <View style={styles.pageHeaderRow}>
        <Text style={styles.pageTitle}>Settings</Text>

        <View style={styles.systemBadge}>
          <Text style={styles.systemBadgeText}>
            {isMetric ? 'Metric\nSystem' : 'Custom\nUnits'}
          </Text>
        </View>
      </View>

      {/* Main Units & Measurement Card */}
      <View style={styles.mainCard}>
        {/* Card Header */}
        <View style={styles.cardHeaderRow}>
          <View style={styles.cardTitleGroup}>
            <View style={styles.rulerBadge}>
              <MaterialCommunityIcons
                name="ruler"
                size={18}
                color="#1E293B"
              />
            </View>
            <Text style={styles.cardTitle}>{'Units &\nMeasurement'}</Text>
          </View>

          <View style={styles.metBadge}>
            <Text style={[typography.labelSm, { color: colors.textCloud }]}>
              METEOROLOGY
            </Text>
          </View>
        </View>

        {/* 1. Temperature Scale */}
        <View style={styles.sectionBlock}>
          <View style={styles.sectionLabelRow}>
            <Text style={styles.sectionTitle}>Temperature Scale</Text>
            <Text style={styles.sectionHint}>
              {prefs.tempUnit === 'C' ? 'Metric (°C)' : 'Imperial (°F)'}
            </Text>
          </View>

          <View style={styles.segmentContainer}>
            {/* Fahrenheit */}
            <Pressable
              onPress={() => update('tempUnit', 'F')}
              accessibilityRole="radio"
              accessibilityLabel="Fahrenheit"
              accessibilityState={{ checked: prefs.tempUnit === 'F' }}
              style={[
                styles.tempOption,
                prefs.tempUnit === 'F' && styles.optionSelected,
              ]}
            >
              <Ionicons
                name="thermometer-outline"
                size={18}
                color={prefs.tempUnit === 'F' ? '#1E293B' : colors.textMist}
              />
              <Text
                style={[
                  styles.tempOptionText,
                  prefs.tempUnit === 'F' && styles.optionTextSelected,
                ]}
              >
                {'Fahrenheit\n(°F)'}
              </Text>
            </Pressable>

            {/* Celsius */}
            <Pressable
              onPress={() => update('tempUnit', 'C')}
              accessibilityRole="radio"
              accessibilityLabel="Celsius"
              accessibilityState={{ checked: prefs.tempUnit === 'C' }}
              style={[
                styles.tempOption,
                prefs.tempUnit === 'C' && styles.optionSelected,
              ]}
            >
              <Ionicons
                name="thermometer"
                size={18}
                color={prefs.tempUnit === 'C' ? '#1E293B' : colors.textMist}
              />
              <Text
                style={[
                  styles.tempOptionText,
                  prefs.tempUnit === 'C' && styles.optionTextSelected,
                ]}
              >
                Celsius (°C)
              </Text>
            </Pressable>
          </View>
        </View>

        {/* 2. Wind Velocity */}
        <View style={styles.sectionBlock}>
          <View style={styles.sectionLabelRow}>
            <View style={styles.iconLabel}>
              <MaterialCommunityIcons
                name="weather-windy"
                size={17}
                color={colors.textMist}
              />
              <Text style={styles.sectionTitle}>Wind Velocity</Text>
            </View>
            <Text style={styles.sectionHint}>{prefs.windUnit} default</Text>
          </View>

          <View style={styles.windRow}>
            {(['mph', 'km/h', 'knots', 'm/s'] as WindUnit[]).map((wUnit) => {
              const selected = prefs.windUnit === wUnit;
              return (
                <Pressable
                  key={wUnit}
                  onPress={() => update('windUnit', wUnit)}
                  accessibilityRole="radio"
                  accessibilityLabel={`Wind velocity ${wUnit}`}
                  accessibilityState={{ checked: selected }}
                  style={[
                    styles.windChip,
                    selected && styles.optionSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.windChipText,
                      selected && styles.optionTextSelected,
                    ]}
                  >
                    {wUnit}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* 3. Pressure & Precipitation 2-Column Grid */}
        <View style={styles.bottomGrid}>
          {/* Pressure Column */}
          <View style={styles.gridCol}>
            <View style={styles.iconLabel}>
              <MaterialCommunityIcons
                name="arrow-collapse-vertical"
                size={16}
                color={colors.textMist}
              />
              <Text style={styles.sectionTitle}>Pressure</Text>
            </View>

            <View style={styles.verticalStack}>
              {(['inHg', 'hPa', 'mbar'] as PressureUnit[]).map((pUnit) => {
                const selected = prefs.pressureUnit === pUnit;
                return (
                  <Pressable
                    key={pUnit}
                    onPress={() => update('pressureUnit', pUnit)}
                    accessibilityRole="radio"
                    accessibilityLabel={`Pressure ${pUnit}`}
                    accessibilityState={{ checked: selected }}
                    style={[
                      styles.stackOption,
                      selected && styles.optionSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.stackOptionText,
                        selected && styles.optionTextSelected,
                      ]}
                    >
                      {pUnit}
                    </Text>
                    {selected && (
                      <Ionicons name="checkmark" size={16} color="#1E293B" />
                    )}
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Precipitation Column */}
          <View style={styles.gridCol}>
            <View style={styles.iconLabel}>
              <Ionicons
                name="water-outline"
                size={16}
                color={colors.textMist}
              />
              <Text style={styles.sectionTitle}>Precipitation</Text>
            </View>

            <View style={styles.verticalStack}>
              {(
                [
                  { id: 'in', label: 'Inches (in)' },
                  { id: 'mm', label: 'Millimeters (mm)' },
                ] as const
              ).map((item) => {
                const selected = prefs.precipUnit === item.id;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => update('precipUnit', item.id)}
                    accessibilityRole="radio"
                    accessibilityLabel={item.label}
                    accessibilityState={{ checked: selected }}
                    style={[
                      styles.stackOption,
                      { flex: 1 },
                      selected && styles.optionSelected,
                    ]}
                  >
                    <Text
                      numberOfLines={1}
                      adjustsFontSizeToFit
                      style={[
                        styles.stackOptionText,
                        selected && styles.optionTextSelected,
                      ]}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.md,
  },
  pageHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pageTitle: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 32,
    lineHeight: 38,
    color: '#FFFFFF',
  },
  systemBadge: {
    backgroundColor: '#364152',
    borderRadius: radii.md,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  systemBadgeText: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 12,
    lineHeight: 16,
    color: colors.accentSun,
  },
  mainCard: {
    backgroundColor: '#364152',
    borderRadius: radii.xl,
    padding: 20,
    gap: 22,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 16,
    elevation: 6,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  cardTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rulerBadge: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: colors.accentSun,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardTitle: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 21,
    lineHeight: 26,
    color: colors.textCloud,
  },
  metBadge: {
    backgroundColor: '#2B3442',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: radii.sm,
  },
  sectionBlock: {
    gap: 10,
  },
  sectionLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  iconLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectionTitle: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 15,
    color: colors.textCloud,
  },
  sectionHint: {
    fontFamily: 'SpaceGrotesk_600SemiBold',
    fontSize: 13,
    color: colors.accentSun,
  },
  segmentContainer: {
    flexDirection: 'row',
    backgroundColor: '#2B3442',
    borderRadius: radii.md,
    padding: 5,
    gap: 6,
  },
  tempOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: radii.default,
    gap: 8,
  },
  tempOptionText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 14,
    lineHeight: 18,
    color: colors.textMist,
    textAlign: 'center',
  },
  windRow: {
    flexDirection: 'row',
    gap: 8,
  },
  windChip: {
    flex: 1,
    backgroundColor: '#434F63',
    borderRadius: radii.md,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  windChipText: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 14,
    color: colors.textCloud,
  },
  bottomGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  gridCol: {
    flex: 1,
    gap: 10,
  },
  verticalStack: {
    flex: 1,
    backgroundColor: '#2B3442',
    borderRadius: radii.lg,
    padding: 6,
    gap: 6,
  },
  stackOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderRadius: radii.md,
  },
  stackOptionText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 14,
    color: colors.textCloud,
  },
  optionSelected: {
    backgroundColor: colors.accentSun,
  },
  optionTextSelected: {
    color: '#1E293B',
    fontFamily: 'SpaceGrotesk_700Bold',
  },
});