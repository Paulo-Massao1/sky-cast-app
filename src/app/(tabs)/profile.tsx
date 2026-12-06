import {
  View,
  Text,
  StyleSheet,
  Pressable,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "@/shared/theme/colors";
import { radii, typography } from "@/shared/theme/typography";
import { useAuth } from "@/shared/context/AuthContext";
import { useWeather } from "@/shared/context/WeatherContext";

export default function ProfileCard() {
    //Grab the user details from the context provider pog
    const { user, guest } = useAuth();
    const { pinnedCities } = useWeather();

  return (
    <View style={styles.card}>

      <View style={styles.header}>
        <Text style={styles.sectionLabel}>YOUR PROFILE</Text>
        <Text style={styles.email}>{user?.email || "Signed in as Guest"}</Text>
      </View>

      <View style={styles.profileContent}>
              
        {user && !guest && (
            <View>
            <Text style={styles.sectionTitle}>Pinned Locations</Text>

            {pinnedCities.length > 0 ? (
                pinnedCities.map((city) => (
                <View key={city.id} style={styles.cityCard}>
                    <Text style={styles.cityName}>
                    {city.name}, {city.region}
                    </Text>

                    <Text style={styles.cityCondition}>
                    {city.conditionText}
                    </Text>

                    <Text style={styles.cityTemperature}>
                    {Math.round(city.tempCelsius)}°
                    </Text>
                </View>
                ))
            ) : (
                <Text>YOU HAVENT PINNED ANYTHING YET. WHY HAVENT YOU PINNED ANYTHING YET?</Text>
            )}
            </View>
      )}
      {guest && (<Text>You gotta sign in if you want to pin a location, nerd</Text>)}
      </View>

      <View style={styles.statusContainer}>
              <Text style={styles.statusText}>{user ? "Account Active" : ""}</Text>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#364152",
    borderRadius: radii.lg,
    padding: 20,
    margin: "auto"
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },

  sectionLabel: {
    ...typography.labelMd,
    color: colors.accentSun,
    letterSpacing: 1.5,
  },

  editButton: {
    padding: 6,
    borderRadius: radii.md,
    backgroundColor: "rgba(255,255,255,0.06)",
  },

  profileContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },

  avatar: {
    width: 68,
    height: 68,
    borderRadius: radii.full,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },

  userInfo: {
    flex: 1,
    gap: 5,
  },

  name: {
    ...typography.headingMd,
    color: colors.textCloud,
  },

  email: {
    ...typography.bodyMd,
    color: "#AAB6C5",
  },

  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 20,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.08)",
  },

  statusDot: {
    width: 8,
    height: 8,
    borderRadius: radii.full,
    backgroundColor: "#73D69A",
  },

  statusText: {
    ...typography.bodySm,
    color: "#AAB6C5",
    },
  container: {
    flex: 1,
    backgroundColor: "#1E293B",
    padding: 20,
  },

  title: {
    fontSize: 28,
    fontFamily: "SpaceGrotesk_700Bold",
    color: colors.textCloud,
    marginBottom: 24,
  },

  sectionTitle: {
    fontSize: 20,
    fontFamily: "SpaceGrotesk_600SemiBold",
    color: colors.textCloud,
    marginBottom: 14,
  },

  cityCard: {
    backgroundColor: "#364152",
    borderRadius: radii.lg,
    padding: 18,
    marginBottom: 12,

    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",

    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.16,
    shadowRadius: 12,
    elevation: 5,

    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
  },

  cityName: {
    flex: 1,
    fontSize: 16,
    fontFamily: "PlusJakartaSans_500Medium",
    color: colors.textCloud,
  },

  cityCondition: {
    fontSize: 12,
    fontFamily: "PlusJakartaSans_400Regular",
    color: "#AAB6C5",
    marginTop: 4,
  },

  cityTemperature: {
    fontSize: 26,
    fontFamily: "SpaceGrotesk_600SemiBold",
    color: colors.accentSun,
    marginLeft: 12,
  },
});
