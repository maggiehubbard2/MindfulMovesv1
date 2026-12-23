import { HapticTab } from '@/components/HapticTab';
import { type } from '@/constants/typography';
import { useAuth } from '@/context/AuthContext';
import { useOnboarding } from '@/context/OnboardingContext';
import { Ionicons } from '@expo/vector-icons';
import { router, Tabs } from 'expo-router';
import React, { useEffect } from 'react';
import { ActivityIndicator, Platform, Text, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

export default function TabLayout() {
  const { colors } = useTheme();
  const { user, authReady } = useAuth();
  const { phase } = useOnboarding();
  const tabBarBackground = colors.background;
  const tabBarBorder = colors.hairline;
  const tabBarActiveIcon = colors.primary;
  const tabBarActiveLabel = colors.text;
  const tabBarInactive = colors.textMuted;

  useEffect(() => {
    if (authReady && !user) {
      router.replace('/login');
    } else if (phase === 'onboarding') {
      router.replace('/onboarding');
    }
  }, [user, authReady, phase]);

  if (!authReady) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: tabBarActiveIcon,
        tabBarInactiveTintColor: tabBarInactive,
        headerStyle: {
          backgroundColor: colors.background,
        },
        headerTintColor: colors.text,
        tabBarButton: HapticTab,
        tabBarLabel: ({ focused, children }) => (
          <Text
            style={[
              type.tabLabel,
              { color: focused ? tabBarActiveLabel : tabBarInactive },
            ]}
          >
            {children}
          </Text>
        ),
        tabBarStyle: Platform.select({
          ios: {
            backgroundColor: tabBarBackground,
            borderTopColor: tabBarBorder,
            borderTopWidth: 1,
            position: 'absolute',
          },
          default: {
            backgroundColor: tabBarBackground,
            borderTopColor: tabBarBorder,
            borderTopWidth: 1,
          },
        }),
      }}>
      <Tabs.Screen
        name="dashboard"
        options={{
          title: 'Dashboard',
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="grid-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="habits"
        options={{
          title: 'Habits',
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="checkmark-done-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="streak"
        options={{
          title: 'Calendar',
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="flame-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="settings-outline" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
