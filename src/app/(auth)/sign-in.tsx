/*
 * Author: Noah Stelmack
 * Date: December 5, 2026
 * Time Spent Creating: Pretty short, surprisingly
 * Description: Sign-in page that has been based off of the "Packing List" activity, if you need a reference to a simpler version.
 *              Makes use of the custom AuthContext that took way too long to make.
 */

import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Field from "@/features/auth/Field";
import { supabase } from "@/lib/supabase";
import { useAuth } from "../context/AuthContext";

const SignIn = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  
  //This is the main guest functionality
  //OOP-ass way of using this function because I have Java brain
  const auth = useAuth();
  const continueAsGuest = auth.continueAsGuest;

  const signIn = async () => {
    setBusy(true);
    setMessage("");

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setMessage(error.message);
    }

    setBusy(false);
  };

  const signUp = async () => {
    setBusy(true);
    setMessage("");

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
    });

    if (error) {
      setMessage(error.message);
      setBusy(false);
      return;
    }

    if (data.session === null) {
      setMessage(
        "Account made, but not signed in — this project still confirms " +
          "email addresses. Turn Confirm email off in the dashboard."
      );
    }

    setBusy(false);
  };

  return (
    <View style={styles.screen}>
      <Text style={styles.intro}></Text>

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
        placeholder="At least six characters"
        secureTextEntry
        autoCapitalize="none"
      />

      <Pressable
        style={[styles.button, busy && styles.buttonOff]}
        disabled={busy}
        onPress={signIn}
      >
        <Text style={styles.buttonText}>{busy ? "…" : "Sign in"}</Text>
      </Pressable>

      <Pressable
        style={[styles.ghost, busy && styles.ghostOff]}
        disabled={busy}
        onPress={signUp}
      >
        <Text style={styles.ghostText}>Create an Account</Text>
      </Pressable>

      <Pressable
        style={styles.guestButton}
        disabled={busy}
        onPress={continueAsGuest}
      >
        <Text style={styles.guestButtonText}>Continue as Guest</Text>
      </Pressable>

      {message !== "" ? (
        <View style={styles.problem}>
          <Text style={styles.problemText}>{message}</Text>
        </View>
      ) : null}
    </View>
  );
};

export default SignIn;


const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F4F8FC',
    padding: 24,
    justifyContent: 'center',
  },
  intro: {
    fontSize: 16,
    lineHeight: 24,
    color: '#52687A',
    marginBottom: 32,
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#1769AA',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
  },
  buttonOff: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  ghost: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D7E3EE',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  ghostOff: {
    opacity: 0.5,
  },
  ghostText: {
    color: '#1769AA',
    fontSize: 15,
    fontWeight: '600',
  },
  problem: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D7E3EE',
    borderRadius: 10,
    padding: 14,
    marginTop: 20,
  },
  problemText: {
    color: '#12263A',
    fontSize: 14,
    lineHeight: 21,
  },
    guestButton: {
    backgroundColor: '#FDB813',
    height: 48,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 4,
      elevation: 3,
    paddingVertical: 15,
    paddingHorizontal: 20,
    marginTop: 24,
  },

  guestButtonText: {
    color: '#1A1A1A',
    fontSize: 15,
    fontWeight: '600',
  },
  });
