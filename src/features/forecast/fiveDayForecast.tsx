import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

import { colors } from '@/shared/theme/colors';
import { radii, typography } from '@/shared/theme/typography';
import type { Coordinates, DailyForecast, HourlyForecast } from '@/shared/types/weather';
import { mapIconCodeToVector } from '@/shared/services/weatherHelpers';
import { fetchForecastData } from './forecastApi';

export function useFiveDayForecast(coordinates: Coordinates | null) {
  const [hourly, setHourly] = useState<HourlyForecast[]>([]);
  const [daily, setDaily] = useState<DailyForecast[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [requestVersion, setRequestVersion] = useState(0);

  const latitude = coordinates?.latitude;
  const longitude = coordinates?.longitude;

  const refetch = useCallback(() => {
    setRequestVersion((v) => v + 1);
  }, []);

  useEffect(() => {
    if (latitude === undefined || longitude === undefined) {
      return;
    }

    const controller = new AbortController();

    queueMicrotask(() => {
      if (!controller.signal.aborted) {
        setError(null);
        setIsLoading(true);
      }
    });

    fetchForecastData({ latitude, longitude }, controller.signal)
      .then((res) => {
        setHourly(res.hourly);
        setDaily(res.daily);
      })
      .catch((err: unknown) => {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load forecast.',
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [latitude, longitude, requestVersion]);

  const hasCoordinates = latitude !== undefined && longitude !== undefined;

  return {
    hourly: hasCoordinates ? hourly : [],
    daily: hasCoordinates ? daily : [],
    isLoading: hasCoordinates ? isLoading : false,
    error: hasCoordinates ? error : null,
    refetch,
  };
}

interface FiveDayForecastProps {
  daily: DailyForecast[];
  formatTemp: (celsius: number) => string;
  isLoading?: boolean;
  error?: string | null;
}

export default function FiveDayForecastCard({
  daily,
  formatTemp,
  isLoading = false,
  error = null,
}: FiveDayForecastProps) {
  const formatDailyDate = (isoDate: string, index: number) => {
    const parsed = new Date(`${isoDate}T12:00:00`);
    const day =
      index === 0
        ? 'Today'
        : parsed.toLocaleDateString('en-US', { weekday: 'short' });
    const shortDate = parsed.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
    return { day, shortDate };
  };

  const getRangeBarMetrics = (
    low: number,
    high: number,
    allDays: DailyForecast[],
  ) => {
    const minTemp = Math.min(...allDays.map((d) => d.lowCelsius));
    const maxTemp = Math.max(...allDays.map((d) => d.highCelsius));
    const span = Math.max(maxTemp - minTemp, 1);
    const leftPct = ((low - minTemp) / span) * 100;
    const widthPct = Math.max(((high - low) / span) * 100, 12);
    return { left: `${leftPct}%` as const, width: `${widthPct}%` as const };
  };

  if (isLoading) {
    return (
      <View style={[styles.card, { alignItems: 'center', paddingVertical: 24 }]}>
        <ActivityIndicator color={colors.accentSun} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.card, { borderColor: colors.alertCrimson, borderWidth: 1 }]}>
        <Text style={[typography.bodySm, { color: colors.alertCrimson }]}>
          {error}
        </Text>
      </View>
    );
  }

  if (daily.length === 0) return null;

  return (
    <View>
      <View style={styles.sectionHeaderRow}>
        <View style={styles.sectionTitleGroup}>
          <Ionicons name="calendar-outline" size={15} color={colors.accentSun} />
          <Text style={[typography.labelMd, { color: colors.textCloud }]}>
            5-DAY OUTLOOK
          </Text>
        </View>
      </View>

      <View style={[styles.card, { paddingVertical: 8 }]}>
        {daily.map((row, index) => {
          const { day, shortDate } = formatDailyDate(row.date, index);
          const iconName = mapIconCodeToVector(row.condition.iconCode);
          const precip = row.precipChancePercent ?? 0;
          const barMetrics = getRangeBarMetrics(
            row.lowCelsius,
            row.highCelsius,
            daily,
          );

          return (
            <View
              key={row.date}
              style={[
                styles.dailyRow,
                index === daily.length - 1 && { borderBottomWidth: 0 },
              ]}
            >
              <View style={{ width: 64 }}>
                <Text
                  style={[
                    typography.bodyMd,
                    { color: colors.textCloud, fontWeight: '600' },
                  ]}
                >
                  {day}
                </Text>
                <Text style={typography.bodySm}>{shortDate}</Text>
              </View>

              <View style={styles.dailyPrecipCol}>
                <MaterialCommunityIcons
                  name={iconName}
                  size={19}
                  color={
                    iconName === 'weather-sunny'
                      ? colors.accentSun
                      : colors.textCloud
                  }
                />
                <Text
                  style={[
                    typography.bodySm,
                    precip >= 40 && {
                      color: colors.accentSun,
                      fontWeight: '600',
                    },
                  ]}
                >
                  {precip}%
                </Text>
              </View>

              <Text style={[typography.bodyMd, { width: 32, textAlign: 'right' }]}>
                {formatTemp(row.lowCelsius)}
              </Text>

              <View style={styles.rangeTrack}>
                <View style={[styles.rangeFill, barMetrics]} />
              </View>

              <Text
                style={[
                  typography.bodyMd,
                  { width: 34, color: colors.textCloud, fontWeight: '600' },
                ]}
              >
                {formatTemp(row.highCelsius)}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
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
  dailyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  dailyPrecipCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    width: 58,
  },
  rangeTrack: {
    flex: 1,
    height: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderRadius: radii.full,
    overflow: 'hidden',
  },
  rangeFill: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    backgroundColor: colors.accentSun,
    borderRadius: radii.full,
  },
});
