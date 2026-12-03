import React, { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { SettingsView, UserPreferences } from '../shared/components/SettingsView';
import { SearchView } from '../shared/components/SearchView';
import { colors } from '@/shared/theme/colors';
import { spacing, radii, typography } from '@/shared/theme/typography';
import { SavedCity, WeatherReport, DailyForecast } from '@/shared/types/weather';
import {
  POPULAR_CITIES,
  fetchWeatherByCoordinates,
  mapIconCodeToVector,
  CitySearchPreview,
} from '../shared/services/weatherApi';

export default function SkyCastScreen() {
  const insets = useSafeAreaInsets();

  const [report, setReport] = useState<WeatherReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<'WEATHER' | 'SEARCH' | 'SETTINGS'>('WEATHER');
  const [prefs, setPrefs] = useState<UserPreferences>({
    tempUnit: 'C',
    windUnit: 'km/h',
    pressureUnit: 'hPa',
    precipUnit: 'mm',
  });
  const unit = prefs.tempUnit;

  const [pinnedCities, setPinnedCities] = useState<CitySearchPreview[]>([]);
  const [isLocationMenuOpen, setIsLocationMenuOpen] = useState(false);

  const handleTogglePin = (city: CitySearchPreview) => {
    setPinnedCities((prev) =>
      prev.some((item) => item.id === city.id)
        ? prev.filter((item) => item.id !== city.id)
        : [...prev, city]
    );
  };


  const formatTemp = (celsius: number) => {
    const val = unit === 'C' ? celsius : (celsius * 9) / 5 + 32;
    return `${Math.round(val)}°`;
  };

  const formatWind = (mps: number) => {
    switch (prefs.windUnit) {
      case 'mph':
        return `${Math.round(mps * 2.23694)} mph`;
      case 'knots':
        return `${Math.round(mps * 1.94384)} knots`;
      case 'm/s':
        return `${mps.toFixed(1)} m/s`;
      default:
        return `${Math.round(mps * 3.6)} km/h`;
    }
  };

  const formatPressure = (hpa: number) => {
    switch (prefs.pressureUnit) {
      case 'inHg':
        return `${(hpa * 0.02953).toFixed(2)} inHg`;
      case 'mbar':
        return `${Math.round(hpa)} mbar`;
      default:
        return `${Math.round(hpa)} hPa`;
    }
  };

  const formatPrecip = (mm: number) => {
    return prefs.precipUnit === 'in'
      ? `${(mm / 25.4).toFixed(2)} in`
      : `${mm.toFixed(1)} mm`;
  };

  const handleSelectCity = async (city: SavedCity) => {
    setIsLocationMenuOpen(false);
    setLoading(true);
    setError(null);
    setActiveTab('WEATHER');
    try {
      const data = await fetchWeatherByCoordinates(city);
      setReport(data);
    } catch (err: any) {
      setError(err.message || 'Unable to retrieve weather information.');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    if (!report) return;
    setRefreshing(true);
    try {
      const data = await fetchWeatherByCoordinates(report.city);
      setReport(data);
    } finally {
      setRefreshing(false);
    }
  };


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

  const getRangeBarMetrics = (low: number, high: number, allDays: DailyForecast[]) => {
    const minTemp = Math.min(...allDays.map((d) => d.lowCelsius));
    const maxTemp = Math.max(...allDays.map((d) => d.highCelsius));
    const span = Math.max(maxTemp - minTemp, 1);
    const leftPct = ((low - minTemp) / span) * 100;
    const widthPct = Math.max(((high - low) / span) * 100, 12);
    return { left: `${leftPct}%` as const, width: `${widthPct}%` as const };
  };

  const todayForecast = report?.daily[0];

  return (
    <View style={styles.canvas}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          activeTab === 'WEATHER' && !report && !loading && { paddingTop: 44 },
          { paddingBottom: 92 + insets.bottom },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          activeTab === 'WEATHER' && report ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={colors.textCloud}
            />
          ) : undefined
        }
      >
        {/* ================= TAB 1: WEATHER ================= */}
        {activeTab === 'WEATHER' && (
          <>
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

            {/* Empty State */}
            {!loading && !report && (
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
                    onPress={() => setActiveTab('SEARCH')}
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
                        onPress={() => handleSelectCity(city)}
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
            )}

            {/* Live Forecast State */}
            {!loading && report && (
              <>
                {/* Top Location Dropdown & Updated Status Row */}
            <View style={{ zIndex: 20 }}>
              <View style={styles.topStatusRow}>
                <Pressable
                  onPress={() => setIsLocationMenuOpen((prev) => !prev)}
                  accessibilityRole="button"
                  accessibilityLabel={`Selected location ${report.current.cityName}. Tap to switch pinned cities.`}
                  accessibilityState={{ expanded: isLocationMenuOpen }}
                  style={[
                    styles.locationPill,
                    isLocationMenuOpen && styles.locationPillOpen,
                  ]}
                >
                  <Ionicons name="navigate-outline" size={15} color={colors.accentSun} />
                  <Text style={[typography.bodyLg, { fontWeight: '600' }]}>
                    {report.current.cityName}
                  </Text>
                  <Ionicons
                    name={isLocationMenuOpen ? 'chevron-up' : 'chevron-down'}
                    size={15}
                    color={colors.accentSun}
                  />
                </Pressable>

                <View style={styles.updatedPill}>
                  <View style={styles.updatedDot} />
                  <Text style={[typography.labelSm, { color: colors.textCloud }]}>
                    {report.updatedAt}
                  </Text>
                </View>
              </View>

              {/* Pinned Locations Dropdown Menu */}
              {isLocationMenuOpen && (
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
                      const isCurrent = city.id === report.city.id;
                      return (
                        <Pressable
                          key={city.id}
                          onPress={() => handleSelectCity(city)}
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

                  {/* Footer Action to Search / Manage Pins */}
                  <Pressable
                    onPress={() => {
                      setIsLocationMenuOpen(false);
                      setActiveTab('SEARCH');
                    }}
                    style={styles.dropdownFooterBtn}
                  >
                    <Ionicons name="search" size={14} color="#1E293B" />
                    <Text style={styles.dropdownFooterText}>Search & Manage Cities</Text>
                  </Pressable>
                </View>
              )}
            </View>

                {/* Hero Weather Card */}
                <View style={styles.card}>
                  <View style={styles.heroMainRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.heroTemp}>
                        {formatTemp(report.current.temperatureCelsius)}{unit}
                      </Text>
                      <Text style={[typography.headlineSm, { marginTop: 2, marginBottom: 14 }]}>
                        {report.current.condition.description}
                      </Text>

                      <View style={styles.heroMetaRow}>
                        <View>
                          <Text style={typography.bodySm}>Feels like</Text>
                          <Text style={[typography.bodyMd, { color: colors.textCloud, fontWeight: '600' }]}>
                            {formatTemp(report.current.feelsLikeCelsius ?? report.current.temperatureCelsius)}{unit}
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
                      name={mapIconCodeToVector(report.current.condition.iconCode)}
                      size={84}
                      color={colors.accentSun}
                    />
                  </View>
                </View>

                {/* Hourly Trajectory */}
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
                    {report.hourly.map((item) => {
                      const iconName = mapIconCodeToVector(item.condition.iconCode);
                      return (
                        <View
                          key={item.time}
                          style={[
                            styles.hourlyCard,
                            item.isNow && styles.hourlyCardNow,
                          ]}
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

                {/* 5-Day Outlook */}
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
                    {report.daily.map((row, index) => {
                      const { day, shortDate } = formatDailyDate(row.date, index);
                      const iconName = mapIconCodeToVector(row.condition.iconCode);
                      const precip = row.precipChancePercent ?? 0;
                      const barMetrics = getRangeBarMetrics(row.lowCelsius, row.highCelsius, report.daily);

                      return (
                        <View
                          key={row.date}
                          style={[
                            styles.dailyRow,
                            index === report.daily.length - 1 && { borderBottomWidth: 0 },
                          ]}
                        >
                          <View style={{ width: 64 }}>
                            <Text style={[typography.bodyMd, { color: colors.textCloud, fontWeight: '600' }]}>
                              {day}
                            </Text>
                            <Text style={typography.bodySm}>{shortDate}</Text>
                          </View>

                          <View style={styles.dailyPrecipCol}>
                            <MaterialCommunityIcons
                              name={iconName}
                              size={19}
                              color={iconName === 'weather-sunny' ? colors.accentSun : colors.textCloud}
                            />
                            <Text
                              style={[
                                typography.bodySm,
                                precip >= 40 && { color: colors.accentSun, fontWeight: '600' },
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

                          <Text style={[typography.bodyMd, { width: 34, color: colors.textCloud, fontWeight: '600' }]}>
                            {formatTemp(row.highCelsius)}
                          </Text>
                        </View>
                      );
                    })}
                  </View>
                </View>


                {/* Atmospheric Details (Humidity, Wind, Pressure, Precipitation) */}
                <View style={styles.detailsGrid}>
                  <View style={styles.detailCard}>
                    <View style={styles.detailHeader}>
                      <Ionicons name="water-outline" size={15} color={colors.accentSun} />
                      <Text style={typography.labelSm}>HUMIDITY</Text>
                    </View>
                    <Text style={typography.headlineMd}>{report.current.humidityPercent}%</Text>
                    <Text style={typography.bodySm}>
                      {report.current.humidityPercent > 70 ? 'High moisture' : 'Comfortable'}
                    </Text>
                  </View>

                  <View style={styles.detailCard}>
                    <View style={styles.detailHeader}>
                      <MaterialCommunityIcons name="weather-windy" size={16} color={colors.accentSun} />
                      <Text style={typography.labelSm}>WIND VELOCITY</Text>
                    </View>
                    <Text style={typography.headlineMd}>
                      {formatWind(report.current.windSpeedMetresPerSecond)}
                    </Text>
                    <Text style={typography.bodySm}>Live surface speed</Text>
                  </View>

                  <View style={styles.detailCard}>
                    <View style={styles.detailHeader}>
                      <MaterialCommunityIcons name="gauge" size={16} color={colors.accentSun} />
                      <Text style={typography.labelSm}>PRESSURE</Text>
                    </View>
                    <Text style={typography.headlineMd}>
                      {formatPressure(report.current.pressureHpa ?? 1013)}
                    </Text>
                    <Text style={typography.bodySm}>Barometric</Text>
                  </View>

                  <View style={styles.detailCard}>
                    <View style={styles.detailHeader}>
                      <Ionicons name="rainy-outline" size={15} color={colors.accentSun} />
                      <Text style={typography.labelSm}>PRECIPITATION</Text>
                    </View>
                    <Text style={typography.headlineMd}>
                      {formatPrecip(report.current.precipMm ?? 0)}
                    </Text>
                    <Text style={typography.bodySm}>Last 1 hour</Text>
                  </View>
                </View>

              </>
            )}
          </>
        )}

        {/* ================= TAB 2: SEARCH ================= */}
        {activeTab === 'SEARCH' && (
          <SearchView
            pinnedCities={pinnedCities}
            onTogglePin={handleTogglePin}
            onSelectCity={handleSelectCity}
            unit={prefs.tempUnit}
          />
        )}

            

        {/* ================= TAB 3: SETTINGS ================= */}
        {activeTab === 'SETTINGS' && (
          <SettingsView prefs={prefs} onChangePrefs={setPrefs} />
        )}
      </ScrollView>

      {/* Bottom Tab Dock */}
      <View style={[styles.navDock, { paddingBottom: Math.max(insets.bottom, 10) }]}>
        <Pressable onPress={() => setActiveTab('WEATHER')} 
        accessibilityRole="tab"
        accessibilityLabel="Weather forecast tab"
        accessibilityState={{ selected: activeTab === 'WEATHER' }}
        style={styles.navItem}>
          <Ionicons
            name="sunny-outline"
            size={21}
            color={activeTab === 'WEATHER' ? colors.accentSun : colors.textMist}
          />
          <Text
            style={[
              typography.labelSm,
              { color: activeTab === 'WEATHER' ? colors.accentSun : colors.textMist },
            ]}
          >
            WEATHER
          </Text>
        </Pressable>

        <Pressable 
          onPress={() => setActiveTab('SEARCH')} 
          accessibilityRole="button"
          accessibilityLabel="Search cities"
          style={styles.navItem}>
          <Ionicons
            name="search-outline"
            size={21}
            color={activeTab === 'SEARCH' ? colors.accentSun : colors.textMist}
          />
          <Text
            style={[
              typography.labelSm,
              { color: activeTab === 'SEARCH' ? colors.accentSun : colors.textMist },
            ]}
          >
            SEARCH
          </Text>
        </Pressable>

        <Pressable onPress={() => setActiveTab('SETTINGS')} style={styles.navItem}>
          <Ionicons
            name="options-outline"
            size={21}
            color={activeTab === 'SETTINGS' ? colors.accentSun : colors.textMist}
          />
          <Text
            style={[
              typography.labelSm,
              { color: activeTab === 'SETTINGS' ? colors.accentSun : colors.textMist },
            ]}
          >
            SETTINGS
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  canvas: { flex: 1, backgroundColor: '#6BBCE8' },
  content: { 
    padding: spacing.md, 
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
  },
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
  searchInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2D3748',
    borderRadius: radii.md,
    paddingHorizontal: 12,
    borderWidth: 1.5,
    borderColor: colors.accentSun,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    color: colors.textCloud,
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 15,
  },
  searchResultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  unitOption: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.outlineGrass,
    alignItems: 'center',
  },
  navDock: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#2D3748',
    flexDirection: 'row',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
  },
  navItem: { flex: 1, alignItems: 'center', gap: 4 },
  locationPillOpen: {
    borderWidth: 1.5,
    borderColor: colors.accentSun,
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
  dropdownItemActive: {
    backgroundColor: 'rgba(253, 184, 19, 0.14)',
  },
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
