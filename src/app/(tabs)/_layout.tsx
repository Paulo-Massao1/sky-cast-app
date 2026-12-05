/*
 * Author: Noah Stelmack
 * Date: December 5, 2026
 * Time Spent Creating: This was actually really easy lol
 * Description: Provides the tab layout and nav for all screens outside of auth. 
 *              The user can only access these once they have logged in or continued as a guest.
 */

import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { colors } from "@/shared/theme/colors";

const TabLayout = () => {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Weather Dashboard",
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? "checkbox" : "checkbox-outline"}
              size={size}
            />
          ),
        }}
      />
    </Tabs>
  );
};

export default TabLayout;