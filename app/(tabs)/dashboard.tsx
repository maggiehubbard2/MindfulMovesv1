import DailyHabitList from '@/components/DailyHabitList';
import DashboardSkeleton from '@/components/DashboardSkeleton';
import ReminderCard from '@/components/ReminderCard';
import ShareStreakScreen from '@/components/ShareStreakScreen';
import WeeklyCalendar from '@/components/WeeklyCalendar';
import WelcomeBackCard from '@/components/WelcomeBackCard';
import ScreenTitle from '@/components/ui/ScreenTitle';
import { type } from '@/constants/typography';
import { useAuth } from '@/context/AuthContext';
import { useHabits } from '@/context/HabitsContext';
import { useTheme } from '@/context/ThemeContext';
import { useHabitLimitGate } from '@/hooks/useHabitLimitGate';
import { consumeStreakPreview, isDemoMode, subscribeStreakPreview } from '@/utils/demoMode';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import ConfettiCannon from 'react-native-confetti-cannon';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function DashboardScreen() {
  const { colors, isDarkMode } = useTheme();
  const { userProfile, refreshUserProfile, loading } = useAuth();
  const { setSelectedDate, getHabitsForDate, selectedDate, habits, calculateCurrentStreak, refresh } = useHabits();
  const { ensureCanAddHabit } = useHabitLimitGate();
  const [showConfetti, setShowConfetti] = useState(false);
  const [showShareScreen, setShowShareScreen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const previousAllCompletedRef = useRef<boolean | null>(null);

  useEffect(() => {
    if (!isDemoMode()) return;
    const openIfRequested = () => {
      if (consumeStreakPreview()) setShowShareScreen(true);
    };
    openIfRequested();
    return subscribeStreakPreview(openIfRequested);
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  // checkAllHabitsCompleted and useEffects must run every render (Rules of Hooks)
  const checkAllHabitsCompleted = () => {
    const habitsForDate = getHabitsForDate(selectedDate);
    if (habitsForDate.length === 0) {
      setShowConfetti(false);
      previousAllCompletedRef.current = false;
      return;
    }
    const allCompleted = habitsForDate.every(habit => habit.completed);
    const todayNorm = new Date();
    todayNorm.setHours(0, 0, 0, 0);
    const selectedDateNormalized = new Date(selectedDate);
    selectedDateNormalized.setHours(0, 0, 0, 0);
    const isToday = selectedDateNormalized.getTime() === todayNorm.getTime();
    if (!isToday) {
      setShowConfetti(false);
      previousAllCompletedRef.current = false;
      return;
    }
    const previousAllCompleted = previousAllCompletedRef.current;
    if (previousAllCompleted === false && allCompleted === true) {
      setShowConfetti(true);
      setTimeout(() => {
        setShowConfetti(false);
        if (calculateCurrentStreak() > 0) setShowShareScreen(true);
      }, 3000);
    } else {
      setShowConfetti(false);
    }
    previousAllCompletedRef.current = allCompleted;
  };

  useEffect(() => {
    if (!loading) checkAllHabitsCompleted();
  }, [selectedDate, habits, loading]);

  useEffect(() => {
    setShowConfetti(false);
    previousAllCompletedRef.current = null;
  }, [selectedDate]);

  if (loading) {
    return <DashboardSkeleton />;
  }

  const today = new Date();
  const hour = today.getHours();
  let greeting = 'Hello';
  if (hour < 12) {
    greeting = 'Morning';
  } else if (hour < 18) {
    greeting = 'Afternoon';
  } else {
    greeting = 'Evening';
  }

  const formattedDate = today.toLocaleDateString('en-US', { 
    weekday: 'long', 
    day: 'numeric', 
    month: 'long', 
  });

  const handleDatePress = (date: Date) => {
    setSelectedDate(date);
  };

  // Handle habit toggle callback
  const handleHabitToggle = () => {
    // Use setTimeout to check after state updates
    setTimeout(() => {
      checkAllHabitsCompleted();
    }, 100);
  };

  // Handle pull-to-refresh
  const onRefresh = async () => {
    setRefreshing(true);
    try {
      // Refresh both habits and user profile data
      await Promise.all([
        refresh(),
        refreshUserProfile(),
      ]);
    } catch (error) {
      // Silent fail - don't disrupt UX
      if (__DEV__) {
        console.error('Error refreshing dashboard:', error);
      }
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <StatusBar style={isDarkMode ? 'light' : 'dark'} />
        
        <ScrollView 
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          }
        >
          <View style={styles.content}>
          {/* Header with Greeting and Profile */}
          <View style={styles.topHeader}>
            <View style={styles.greetingContainer}>
              <ScreenTitle
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.6}
              >
                {greeting}, {userProfile?.firstName || 'there'}
              </ScreenTitle>
              <View style={styles.dateRow}>
                <Text style={[type.dateLine, { color: colors.textMuted }]}>
                  {formattedDate}
                </Text>
                {!isDemoMode() && userProfile?.isAdmin && (
                  <View style={[styles.adminPill, { borderColor: colors.hairline }]}>
                    <Text style={[type.caption, { color: colors.textMuted }]}>Admin</Text>
                  </View>
                )}
              </View>
            </View>
            {/* Profile Picture Placeholder */}
            <TouchableOpacity
              style={[styles.avatarPlaceholder, { backgroundColor: colors.card }]}
              onPress={() => router.push('/(tabs)/settings')}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Open settings"
            >
              <Ionicons name="person-outline" size={22} color={colors.text} />
            </TouchableOpacity>
          </View>

          <WelcomeBackCard />

          {/* Weekly Calendar */}
          <WeeklyCalendar onDatePress={handleDatePress} />

          {/* Reminder Card */}
          {!isDemoMode() && <ReminderCard />}

          {/* Daily Routine List */}
          <DailyHabitList onHabitToggle={handleHabitToggle} />

          <TouchableOpacity
            style={styles.addHabitRow}
            onPress={async () => {
              if (await ensureCanAddHabit()) {
                router.push('/addhabit');
              }
            }}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Add habit"
          >
            <Text style={[type.rowLabel, { color: colors.textMuted }]}>+ Add habit</Text>
          </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
      
      {/* Confetti Animation */}
      {showConfetti && (
        <ConfettiCannon
          count={200}
          origin={{ x: -10, y: 0 }}
          fadeOut={true}
          explosionSpeed={350}
          fallSpeed={3000}
        />
      )}

      {/* Share Streak Screen */}
      <ShareStreakScreen
        visible={showShareScreen}
        onClose={() => setShowShareScreen(false)}
      />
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
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 22,
    paddingTop: 8,
    paddingBottom: 16,
  },
  greetingContainer: {
    flex: 1,
    paddingRight: 12,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  adminPill: {
    borderWidth: 1,
    borderRadius: 99,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  avatarPlaceholder: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  addHabitRow: {
    minHeight: 44,
    marginHorizontal: 16,
    marginTop: 4,
    marginBottom: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
