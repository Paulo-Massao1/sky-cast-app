/*
 * Author: Noah Stelmack
 * Date: December 5, 2026
 * Time Spent Creating: Pretty short, surprisingly
 * Description: Sign-in page that has been based off of the "Packing List" activity, if you need a reference to a simpler version.
 *              Makes use of the custom AuthContext that took way too long to make.
 */


import { useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";

import Field from "@/features/auth/Field";
import { supabase } from "@/shared/config/supabase";
import { useAuth } from "@/shared/context/AuthContext";

import { colors } from "@/shared/theme/colors";
import { radii, typography } from "@/shared/theme/typography";

const SignIn = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const auth = useAuth();
  const continueAsGuest = auth.continueAsGuest;

  const signIn = async () => {
    setBusy(true);
    setMessage("");

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) setMessage(error.message);
    } catch {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const signUp = async () => {
    setBusy(true);
    setMessage("");

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
      });

      if (error) {
        setMessage(error.message);
        return;
      }

      if (data.session === null) {
        setMessage(
          "Account created, but email confirmation is required before signing in."
        );
      }
    } catch {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.screen}>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <MaterialCommunityIcons
              name="weather-partly-cloudy"
              size={35}
              color={colors.accentSun}
            />
            <Text
              style={{
                fontFamily: 'SpaceGrotesk_700Bold',
                fontSize: 30,
                color: colors.textCloud,
              }}
            >
              SkyCast
            </Text>
            <Text style={{ color: 'rgba(241, 245, 249, 0.3)', fontSize: 25 }}>
              |
            </Text>
            <Text
              style={{
                fontFamily: 'PlusJakartaSans_500Medium',
                fontSize: 20,
                color: colors.textMist,
              }}
            >
              Weather
            </Text>
          </View>

      <View style={styles.card}>

        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Welcome!</Text>
          <Text style={styles.cardSubtitle}>
            Sign in or continue as guest
          </Text>
        </View>

        <Field
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="Person@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />

        <Field
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="Enter your password"
          secureTextEntry
          autoCapitalize="none"
        />

        <Pressable
          style={({ pressed }) => [
            styles.button,
            busy && styles.buttonOff,
            pressed && !busy && styles.pressed,
          ]}
          disabled={busy}
          onPress={signIn}
        >
          {busy ? (
            <ActivityIndicator color="#1E293B" />
          ) : (
            <Text style={styles.buttonText}>Sign in</Text>
          )}
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.secondaryButton,
            busy && styles.buttonOff,
            pressed && !busy && styles.pressed,
          ]}
          disabled={busy}
          onPress={signUp}
        >
          <Text style={styles.secondaryButtonText}>
            Create an account
          </Text>
              </Pressable>
              
        {message !== "" && (
          <View style={styles.problem}>
            <Ionicons
              name="alert-circle-outline"
              size={18}
              color={colors.alertCrimson}
            />
            <Text style={styles.problemText}>{message}</Text>
          </View>
        )}

        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>OR</Text>
          <View style={styles.dividerLine} />
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.guestButton,
            busy && styles.buttonOff,
            pressed && !busy && styles.pressed,
          ]}
          disabled={busy}
          onPress={continueAsGuest}
        >
          <Ionicons
            name="person-outline"
            size={18}
            color={colors.textCloud}
          />
          <Text style={styles.guestButtonText}>
            Continue as Guest
          </Text>
        </Pressable>

      </View>

      <Text style={styles.footer}>
        By: Paulo, Ryan, Juan, and Noah
      </Text>

    </View>
  );
};

export default SignIn;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#1E293B",
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 32,
  },

  header: {
    alignItems: "center",
    marginBottom: 30,
  },

  iconContainer: {
    marginBottom: 12,
  },

  brand: {
    ...typography.labelMd,
    color: colors.accentSun,
    letterSpacing: 3,
    marginBottom: 6,
  },

  title: {
    ...typography.displayLg,
    color: colors.textCloud,
  },

  subtitle: {
    ...typography.bodyMd,
    color: "#AAB6C5",
    marginTop: 8,
    textAlign: "center",
  },

  card: {
    backgroundColor: "#364152",
    borderRadius: radii.lg,
    padding: 24,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 6,
  },

  cardHeader: {
    marginBottom: 24,
  },

  cardTitle: {
    ...typography.headingLg,
    color: colors.textCloud,
    marginBottom: 6,
  },

  cardSubtitle: {
    ...typography.bodySm,
    color: "#AAB6C5",
  },

  button: {
    backgroundColor: colors.accentSun,
    paddingVertical: 15,
    borderRadius: radii.md,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 24,
  },

  buttonText: {
    ...typography.labelMd,
    color: "#1E293B",
  },

  buttonOff: {
    opacity: 0.5,
  },

  pressed: {
    opacity: 0.75,
  },

  secondaryButton: {
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)",
    paddingVertical: 14,
    borderRadius: radii.md,
    alignItems: "center",
    marginTop: 12,
  },

  secondaryButtonText: {
    ...typography.labelMd,
    color: colors.textCloud,
  },

  problem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    backgroundColor: "rgba(245,108,81,0.10)",
    borderWidth: 1,
    borderColor: colors.alertCrimson,
    borderRadius: radii.md,
    padding: 12,
    marginTop: 16,
  },

  problemText: {
    ...typography.bodySm,
    color: colors.textCloud,
    flex: 1,
  },

  divider: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginVertical: 20,
  },

  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "rgba(255,255,255,0.12)",
  },

  dividerText: {
    ...typography.labelSm,
    color: "#AAB6C5",
  },

  guestButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: "rgba(255,255,255,0.04)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
    paddingVertical: 14,
    borderRadius: radii.md,
  },

  guestButtonText: {
    ...typography.labelMd,
    color: colors.textCloud,
  },

  footer: {
    ...typography.labelSm,
    color: "#8290A2",
    textAlign: "center",
    letterSpacing: 2,
    marginTop: 26,
  },
});
