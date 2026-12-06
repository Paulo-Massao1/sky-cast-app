/*
 * Author: Noah Stelmack
 * Date: December 5, 2026
 * Time Spent Creating: Very little
 * Description: Basic supabase functionality that stores the user's session in async storage in case they close the app and return
 */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";


const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_KEY;

if (!url || !key) {
  throw new Error(
    "Missing EXPO_PUBLIC_SUPABASE_URL or EXPO_PUBLIC_SUPABASE_KEY. " +
      "Check .env, then restart the server with npx expo start --clear."
  );
}

export const supabase = createClient(url, key, {
  auth: {
    // Session is kept in async storage between launches
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
