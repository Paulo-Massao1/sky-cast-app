import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

import { colors } from '../../shared/theme/colors';
import { radii } from '../../shared/theme/typography';
import { PressureUnit, PrecipUnit } from './SettingsView';

interface PressurePrecipProps {
  pressureUnit: PressureUnit;
  precipUnit: PrecipUnit;
  onSelectPressure: (unit: PressureUnit) => void;
  onSelectPrecip: (unit: PrecipUnit) => void;
}

export function PressurePrecip({
  pressureUnit,
  precipUnit,
  onSelectPressure,
  onSelectPrecip,
}: PressurePrecipProps) {
  return (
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
            const selected = pressureUnit === pUnit;
            return (
              <Pressable
                key={pUnit}
                onPress={() => onSelectPressure(pUnit)}
                accessibilityRole="radio"
                accessibilityLabel={`Pressure ${pUnit}`}
                accessibilityState={{ checked: selected }}
                style={[styles.stackOption, selected && styles.optionSelected]}
              >
                <Text
                  style={[
                    styles.stackOptionText,
                    selected && styles.optionTextSelected,
                  ]}
                >
                  {pUnit}
                </Text>
                {selected && <Ionicons name="checkmark" size={16} color="#1E293B" />}
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Precipitation Column */}
      <View style={styles.gridCol}>
        <View style={styles.iconLabel}>
          <Ionicons name="water-outline" size={16} color={colors.textMist} />
          <Text style={styles.sectionTitle}>Precipitation</Text>
        </View>

        <View style={styles.verticalStack}>
          {(
            [
              { id: 'in', label: 'Inches (in)' },
              { id: 'mm', label: 'Millimeters (mm)' },
            ] as const
          ).map((item) => {
            const selected = precipUnit === item.id;
            return (
              <Pressable
                key={item.id}
                onPress={() => onSelectPrecip(item.id)}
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
  );
}

const styles = StyleSheet.create({
  bottomGrid: { flexDirection: 'row', gap: 12 },
  gridCol: { flex: 1, gap: 10 },
  iconLabel: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  sectionTitle: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 15,
    color: colors.textCloud,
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
  optionSelected: { backgroundColor: colors.accentSun },
  optionTextSelected: {
    color: '#1E293B',
    fontFamily: 'SpaceGrotesk_700Bold',
  },
});
