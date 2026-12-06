import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '@/shared/context/AuthContext';
import { useWeather } from '@/shared/context/WeatherContext';
import { colors } from '@/shared/theme/colors';
import { radii, spacing, typography } from '@/shared/theme/typography';

export function ProfileCard() {
  const { user, guest, signOut } = useAuth();
  const {
    pinnedCities,
    pinnedCitiesLoading,
    pinnedCitiesError,
    selectCity,
    formatTemp,
  } = useWeather();
  const [signOutError, setSignOutError] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    setSignOutError(null);

    try {
      await signOut();
    } catch {
      setSignOutError('Unable to sign out. Please try again.');
      setSigningOut(false);
    }
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.accountCard}>
        <View style={styles.avatar}>
          <Ionicons
            name={guest ? 'person-outline' : 'person'}
            size={28}
            color={colors.accentSun}
          />
        </View>

        <View style={styles.accountDetails}>
          <Text style={styles.accountLabel}>{guest ? 'Guest mode' : 'Signed in'}</Text>
          <Text style={styles.accountValue} numberOfLines={1}>
            {user?.email ?? 'Pins are stored on this device for this session.'}
          </Text>
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Pinned Locations</Text>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{pinnedCities.length}</Text>
        </View>
      </View>

      {pinnedCitiesLoading ? (
        <View style={styles.feedbackCard}>
          <ActivityIndicator color={colors.accentSun} />
          <Text style={styles.feedbackText}>Loading saved cities...</Text>
        </View>
      ) : pinnedCitiesError ? (
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>{pinnedCitiesError}</Text>
        </View>
      ) : pinnedCities.length === 0 ? (
        <View style={styles.feedbackCard}>
          <Ionicons name="bookmark-outline" size={24} color={colors.accentSun} />
          <Text style={styles.feedbackText}>No pinned cities yet.</Text>
        </View>
      ) : (
        <View style={styles.cityList}>
          {pinnedCities.map((city) => (
            <Pressable
              key={city.id}
              onPress={() => selectCity(city)}
              accessibilityRole="button"
              accessibilityLabel={`View weather for ${city.name}`}
              style={({ pressed }) => [
                styles.cityCard,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.cityDetails}>
                <Text style={styles.cityName} numberOfLines={1}>
                  {city.name}, {city.region}
                </Text>
                <Text style={styles.cityCondition}>{city.conditionText}</Text>
              </View>
              <Text style={styles.cityTemperature}>{formatTemp(city.tempCelsius)}</Text>
              <Ionicons name="chevron-forward" size={18} color={colors.textMist} />
            </Pressable>
          ))}
        </View>
      )}

      {signOutError ? <Text style={styles.signOutError}>{signOutError}</Text> : null}

      <Pressable
        onPress={handleSignOut}
        disabled={signingOut}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.signOutButton,
          (pressed || signingOut) && styles.pressed,
        ]}
      >
        {signingOut ? (
          <ActivityIndicator color="#1E293B" />
        ) : (
          <>
            <Ionicons
              name={guest ? 'log-in-outline' : 'log-out-outline'}
              size={18}
              color="#1E293B"
            />
            <Text style={styles.signOutText}>
              {guest ? 'Go to Sign In' : 'Sign Out'}
            </Text>
          </>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.md,
  },
  accountCard: {
    backgroundColor: '#364152',
    borderRadius: radii.lg,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(253, 184, 19, 0.14)',
  },
  accountDetails: {
    flex: 1,
    gap: 3,
  },
  accountLabel: {
    ...typography.labelMd,
    color: colors.accentSun,
  },
  accountValue: {
    ...typography.bodyMd,
    color: colors.textCloud,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    ...typography.headingMd,
    color: '#1E293B',
  },
  countBadge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#364152',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  countText: {
    ...typography.labelSm,
    color: colors.textCloud,
  },
  feedbackCard: {
    backgroundColor: '#364152',
    borderRadius: radii.lg,
    padding: 24,
    alignItems: 'center',
    gap: 10,
  },
  feedbackText: {
    ...typography.bodyMd,
    color: colors.textMist,
    textAlign: 'center',
  },
  errorCard: {
    backgroundColor: '#364152',
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.alertCrimson,
    padding: spacing.md,
  },
  errorText: {
    ...typography.bodyMd,
    color: colors.textCloud,
  },
  cityList: {
    gap: 10,
  },
  cityCard: {
    backgroundColor: '#364152',
    borderRadius: radii.lg,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cityDetails: {
    flex: 1,
    gap: 3,
  },
  cityName: {
    ...typography.bodyLg,
    color: colors.textCloud,
    fontWeight: '600',
  },
  cityCondition: {
    ...typography.bodySm,
    color: colors.textMist,
  },
  cityTemperature: {
    ...typography.headingMd,
    color: colors.accentSun,
  },
  signOutError: {
    ...typography.bodySm,
    color: colors.alertCrimson,
    textAlign: 'center',
  },
  signOutButton: {
    minHeight: 48,
    borderRadius: radii.md,
    backgroundColor: colors.accentSun,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: spacing.md,
  },
  signOutText: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 15,
    color: '#1E293B',
  },
  pressed: {
    opacity: 0.72,
  },
});
