/*
 * Author: Noah Stelmack
 * Date: December 5, 2026
 * Time Spent Creating: Too long
 * Description: This is the root layout for the entire app.
 *              It wraps the stack in an AuthProvider component using custom Auth context to enforce authentication or guest sign-in
 */
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { colors } from '@/shared/theme/colors';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { AuthProvider, useAuth } from './context/AuthContext';

function Root() {
  //The supabase mess that was here before can be replaced by 1 line hooray
  const { session, guest, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          contentStyle: { backgroundColor: colors.background },
          headerStyle: { backgroundColor: colors.primary },
          headerTintColor: colors.onPrimary,
          headerTitleStyle: { fontWeight: '700' },
        }}
      >
        <Stack.Protected guard={session !== null || guest}>
          <Stack.Screen name="(tabs)" options={{ title: 'SkyCast' }} />
        </Stack.Protected>

        <Stack.Protected guard={session === null && !guest}>
          <Stack.Screen name="(auth)/sign-in" options={{ title: 'SkyCast' }} />
        </Stack.Protected>
      </Stack>
    </>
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
    backgroundColor: "#000"
  }

});
