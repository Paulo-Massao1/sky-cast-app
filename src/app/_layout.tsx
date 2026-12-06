import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider, useAuth } from '@/shared/context/AuthContext';
import {
  useFonts,
  SpaceGrotesk_600SemiBold,
  SpaceGrotesk_700Bold,
} from '@expo-google-fonts/space-grotesk';
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
} from '@expo-google-fonts/plus-jakarta-sans';

import { WeatherProvider } from '../shared/context/WeatherContext';

import { StyleSheet, View, ActivityIndicator } from 'react-native';

export function Root() {
  const [fontsLoaded, fontError] = useFonts({
    SpaceGrotesk_600SemiBold,
    SpaceGrotesk_700Bold,
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
  });

   const { session, guest, loading } = useAuth();

  if (!fontsLoaded && !fontError) {
  return (
    <View style={styles.loading}>
      <ActivityIndicator size="large" color="#0000FF" />
    </View>
  );
}

   if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={"#0000FF"} />
      </View>
    );
  }

  return (
  <WeatherProvider>
    <StatusBar style="light" />

    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={session !== null || guest}>
        <Stack.Screen name="(tabs)" />
      </Stack.Protected>

      <Stack.Protected guard={session === null && !guest}>
        <Stack.Screen name="(auth)/sign-in" />
      </Stack.Protected>
    </Stack>
  </WeatherProvider>
);
}

//Had to be separated out from Root due to AuthProvider being rendered after useAuth() was being called hierachically (is that a word?)
//My own context was my downfall, but this works so its fine
export default function RootLayout() {
  
  return (
    <AuthProvider>
      <Root />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
  flex: 1,
  backgroundColor: "#FFF",
  justifyContent: "center",
  alignItems: "center",
}

});
