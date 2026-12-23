import CheckCircle from '@/components/ui/CheckCircle';
import HabitProgress from '@/components/ui/HabitProgress';
import { type } from '@/constants/typography';
import { useHabits } from '@/context/HabitsContext';
import { useTheme } from '@/context/ThemeContext';
import { formatLocalDate } from '@/utils/date';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, {
  Easing,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

interface DailyHabitListProps {
  onHabitToggle?: (id: string) => void;
  maxItems?: number;
}

const listMoveTransition = LinearTransition.easing(Easing.out(Easing.cubic)).duration(900);

export default function DailyHabitList({ onHabitToggle, maxItems }: DailyHabitListProps) {
  const { selectedDate, getHabitsForDate, toggleHabit, canEditDate } = useHabits();
  const { colors } = useTheme();
  const [pendingCompletedIds, setPendingCompletedIds] = useState<Set<string>>(new Set());
  
  const habits = getHabitsForDate(selectedDate);
  const isEditable = canEditDate(selectedDate);

  // Sort habits: unchecked first (for dashboard view only)
  // This keeps the user's custom order but prioritizes incomplete habits
  const sortedHabits = [...habits].sort((a, b) => {
    const aEffectiveCompleted = a.completed && !pendingCompletedIds.has(a.id);
    const bEffectiveCompleted = b.completed && !pendingCompletedIds.has(b.id);
    if (aEffectiveCompleted === bEffectiveCompleted) {
      // If both have same completion status, maintain original order
      return 0;
    }
    // Unchecked items come first
    return aEffectiveCompleted ? 1 : -1;
  });

  const displayedHabits = sortedHabits;
  const hasMore = false; // Always show all habits, no "see all" needed

  const handleToggle = (id: string) => {
    if (!isEditable) return;
    const habit = habits.find((h) => h.id === id);
    if (habit && !habit.completed) {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setPendingCompletedIds((prev) => {
        const next = new Set(prev);
        next.add(id);
        return next;
      });
      setTimeout(() => {
        setPendingCompletedIds((prev) => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
      }, 1400);
    }
    toggleHabit(id, selectedDate);
    onHabitToggle?.(id);
  };

  // Calculate streak for a habit based on consecutive completion days
  const calculateStreak = (completionDates: string[]): number => {
    if (!completionDates || completionDates.length === 0) return 0;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayStr = formatLocalDate(today);
    
    // Check if today is completed
    const hasToday = completionDates.includes(todayStr);
    
    // Start counting from today if completed, otherwise from yesterday
    let currentDate = new Date(today);
    if (!hasToday) {
      currentDate.setDate(currentDate.getDate() - 1);
    }
    
    let streak = 0;
    
    // Count consecutive days going backwards
    // Limit to 365 days to prevent infinite loops
    for (let i = 0; i < 365; i++) {
      const dateStr = formatLocalDate(currentDate);
      const isCompleted = completionDates.includes(dateStr);
      
      if (isCompleted) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else {
        // Stop at first gap
        break;
      }
    }
    
    return streak;
  };

  if (habits.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="list-outline" size={48} color={colors.textMuted} />
        <Text style={[type.description, styles.emptyText, { color: colors.textMuted }]}>
          No habits yet. Start by adding your first habit!
        </Text>
      </View>
    );
  }

  const isToday = selectedDate
    ? selectedDate.toDateString() === new Date().toDateString()
    : false;

  const weekday = !selectedDate
    ? 'Daily'
    : isToday
    ? 'Today\'s'
    : selectedDate.toLocaleDateString('en-US', { weekday: 'long' });

  const doneCount = habits.filter((habit) => habit.completed).length;

  return (
    <View style={styles.container}>
      {/* Section Header */}
      <View style={styles.sectionHeader}>
        <HabitProgress
          label={`${weekday} habits`}
          done={doneCount}
          total={habits.length}
        />
        {hasMore && (
          <TouchableOpacity onPress={() => router.push('/(tabs)/habits')}>
            <Text style={[styles.seeAllText, { color: colors.primary }]}>See all</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Habit List */}
      <View style={styles.list}>
        {displayedHabits.map((habit) => {
          const streak = calculateStreak(habit.completionDates || []);

          return (
            <AnimatedHabitRow
              key={habit.id}
              habit={habit}
              colors={colors}
              isEditable={isEditable}
              streak={streak}
              onToggle={() => handleToggle(habit.id)}
            />
          );
        })}
      </View>
    </View>
  );
}

interface AnimatedHabitRowProps {
  habit: any;
  colors: any;
  isEditable: boolean;
  streak: number;
  onToggle: () => void;
}

function AnimatedHabitRow({ habit, colors, isEditable, streak, onToggle }: AnimatedHabitRowProps) {
  const isCompleted = habit.completed;
  const indicatorScale = useSharedValue(1);
  const checkmarkScale = useSharedValue(isCompleted ? 1 : 0);
  const cardScale = useSharedValue(1);
  const strikeProgress = useSharedValue(isCompleted ? 1 : 0);
  const rowTranslateY = useSharedValue(0);
  const [wasCompleted, setWasCompleted] = useState(isCompleted);

  useEffect(() => {
    if (isCompleted && !wasCompleted) {
      // Bounce animation when completed
      indicatorScale.value = withSequence(
        withTiming(1.18, { duration: 140 }),
        withTiming(1.0, { duration: 120 })
      );
      checkmarkScale.value = withSequence(
        withTiming(0, { duration: 120 }),
        withTiming(1, { duration: 200 })
      );
      cardScale.value = withSequence(
        withTiming(0.985, { duration: 90 }),
        withTiming(1.0, { duration: 190 })
      );
      rowTranslateY.value = withSequence(
        withTiming(2, { duration: 120 }),
        withTiming(0, { duration: 160 })
      );
      strikeProgress.value = withTiming(1, { duration: 520 });
    } else if (!isCompleted) {
      strikeProgress.value = withTiming(0, { duration: 220 });
      checkmarkScale.value = withTiming(0, { duration: 140 });
      indicatorScale.value = withTiming(1, { duration: 140 });
      cardScale.value = withTiming(1, { duration: 140 });
      rowTranslateY.value = withTiming(0, { duration: 140 });
    }
    setWasCompleted(isCompleted);
  }, [isCompleted]);

  const animatedIndicatorStyle = useAnimatedStyle(() => ({
    transform: [{ scale: indicatorScale.value }],
  }));

  const animatedCheckmarkStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkmarkScale.value }],
  }));

  const animatedCardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: cardScale.value }, { translateY: rowTranslateY.value }],
  }));

  const animatedStrikeStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: strikeProgress.value }],
  }));

  return (
    <Animated.View style={styles.habitRow} layout={listMoveTransition}>
      <Animated.View style={[styles.habitCardWrapper, animatedCardStyle]}>
        <TouchableOpacity
          style={[
            styles.habitCard,
            { 
              backgroundColor: colors.card,
              opacity: !isEditable ? 0.5 : 1,
            }
          ]}
          onPress={onToggle}
          activeOpacity={0.7}
          disabled={!isEditable}
        >
          <Animated.View style={animatedIndicatorStyle}>
            <CheckCircle
              checked={isCompleted}
              checkmarkStyle={animatedCheckmarkStyle}
            />
          </Animated.View>

          {/* Habit Info */}
          <View style={styles.habitInfo}>
            <View style={styles.habitNameRow}>
              <View style={styles.habitNameWrap}>
                <Text 
                  style={[
                    type.habitName,
                    styles.habitName,
                    { 
                      color: isCompleted ? colors.textMuted : colors.text,
                    }
                  ]}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  {habit.name}
                </Text>
                <Animated.View
                  pointerEvents="none"
                  style={[
                    styles.strikeLine,
                    { backgroundColor: colors.textMuted },
                    animatedStrikeStyle,
                  ]}
                />
              </View>
              {/* Streak Indicator */}
              {streak > 1 && (
                <View style={styles.streakIndicator} pointerEvents="none">
                  <Text style={[type.caption, { color: colors.textMuted }]}>
                    {streak} days
                  </Text>
                </View>
              )}
            </View>
            {habit.description && (
              <Text 
                style={[
                  type.description,
                  { color: colors.textMuted }
                ]} 
                numberOfLines={1}
              >
                {habit.description}
              </Text>
            )}
          </View>
        </TouchableOpacity>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 8,
  },
  sectionHeader: {
    marginBottom: 16,
    paddingHorizontal: 22,
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '600',
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    marginTop: 12,
    textAlign: 'center',
  },
  list: {
    paddingHorizontal: 16,
  },
  habitRow: {
    marginBottom: 8,
  },
  habitCardWrapper: {
    flex: 1,
    minWidth: 0,
  },
  habitCard: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 18,
    gap: 14,
  },
  habitInfo: {
    flex: 1,
    minWidth: 0,
  },
  habitNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  streakIndicator: {
    marginLeft: 8,
    flexShrink: 0,
  },
  habitName: {
    flex: 1,
    minWidth: 0,
  },
  habitNameWrap: {
    flex: 1,
    minWidth: 0,
    position: 'relative',
    justifyContent: 'center',
  },
  strikeLine: {
    position: 'absolute',
    left: 0,
    top: '52%',
    width: '100%',
    height: 2,
    borderRadius: 1,
  },
});
