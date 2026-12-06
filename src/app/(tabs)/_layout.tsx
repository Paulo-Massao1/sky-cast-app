import { View, Text, Pressable } from 'react-native';
import { Tabs } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../../shared/theme/colors';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        sceneStyle: { backgroundColor: '#6BBCE8' },
        headerStyle: { backgroundColor: '#2D3748' },
        headerShadowVisible: false,
        headerTitle: () => (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <MaterialCommunityIcons
              name="weather-partly-cloudy"
              size={24}
              color={colors.accentSun}
            />
            <Text
              style={{
                fontFamily: 'SpaceGrotesk_700Bold',
                fontSize: 19,
                color: colors.textCloud,
              }}
            >
              SkyCast
            </Text>
            <Text style={{ color: 'rgba(241, 245, 249, 0.3)', fontSize: 18 }}>
              |
            </Text>
            <Text
              style={{
                fontFamily: 'PlusJakartaSans_500Medium',
                fontSize: 15,
                color: colors.textMist,
              }}
            >
              Weather
            </Text>
          </View>
        ),
        headerRight: () => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="More options"
            style={{ paddingHorizontal: 16 }}
          >
            <Ionicons
              name="ellipsis-horizontal"
              size={20}
              color={colors.textCloud}
            />
          </Pressable>
        ),
        tabBarStyle: {
          backgroundColor: '#2D3748',
          borderTopWidth: 1,
          borderTopColor: 'rgba(255, 255, 255, 0.08)',
          height: 64,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: colors.accentSun,
        tabBarInactiveTintColor: colors.textMist,
        tabBarLabelStyle: {
          fontFamily: 'SpaceGrotesk_600SemiBold',
          fontSize: 10,
          letterSpacing: 0.8,
          textTransform: 'uppercase',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Weather',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="sunny-outline" size={size} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="search"
        options={{
          title: 'Search',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="search-outline" size={size} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="options-outline" size={size} color={color as string} />
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-outline" size={size} color={color as string} />
          ),
        }}
      />
    </Tabs>
  );
}