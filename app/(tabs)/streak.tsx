import MonthCalendar from '@/components/MonthCalendar';
import ScreenTitle from '@/components/ui/ScreenTitle';
import { type } from '@/constants/typography';
import { useAuth } from '@/context/AuthContext';
import { useHabits } from '@/context/HabitsContext';
import { useTheme } from '@/context/ThemeContext';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function StreakScreen() {
  const { colors, isDarkMode } = useTheme();
  const { userProfile } = useAuth();
  const { setSelectedDate } = useHabits();

  const handleDatePress = (date: Date) => {
    // Navigate to habits screen with the selected date
    setSelectedDate(date);
    router.push('/(tabs)/habits');
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <StatusBar style={isDarkMode ? 'light' : 'dark'} />

        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.content}>
            {/* Header */}
            <View style={styles.header}>
              <ScreenTitle>Your progress</ScreenTitle>
              <Text style={[type.dateLine, { color: colors.textMuted }]}>
                Track your habit completion daily
              </Text>
            </View>

            {/* Calendar */}
            <MonthCalendar onDatePress={handleDatePress} />
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 22,
    paddingTop: 8,
    paddingBottom: 16,
    gap: 4,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
    alignItems: 'center',
  },
  content: {
    width: '100%',
    maxWidth: 640,
  },
});
