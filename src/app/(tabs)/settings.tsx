import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { SettingsView } from '../../features/settings/SettingsView';
import { useWeather } from '../../shared/context/WeatherContext';
import { spacing } from '../../shared/theme/typography';

export default function SettingsRoute() {
  const { prefs, setPrefs } = useWeather();

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <SettingsView prefs={prefs} onChangePrefs={setPrefs} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.md,
    paddingBottom: 32,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
});
