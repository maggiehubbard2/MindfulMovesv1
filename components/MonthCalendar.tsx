import { type } from '@/constants/typography';
import { useHabits } from '@/context/HabitsContext';
import { useTheme } from '@/context/ThemeContext';
import { getMonthDates } from '@/utils/calendarUtils';
import { getHabitCompletionForDate, getHabitMonthStats } from '@/utils/habitCalendarUtils';
import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import ProgressCircle from './ProgressCircle';

interface MonthCalendarProps {
  onDatePress?: (date: Date) => void;
}

export default function MonthCalendar({ onDatePress }: MonthCalendarProps) {
  const { colors } = useTheme();
  const { habits } = useHabits();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [gridWidth, setGridWidth] = useState(0);
  
  const displayedYear = currentDate.getFullYear();
  const displayedMonth = currentDate.getMonth() + 1; // getMonth() returns 0-11
  
  const monthDates = getMonthDates(displayedYear, displayedMonth);
  const monthStats = useMemo(() => 
    getHabitMonthStats(habits, displayedYear, displayedMonth),
    [habits, displayedYear, displayedMonth]
  );
  
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  
  const dayLetters = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const cellWidth = gridWidth > 0 ? gridWidth / 7 : 44;
  const circleSize = Math.min(44, Math.max(28, cellWidth - 6));
  
  const navigateMonth = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    if (direction === 'prev') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else {
      newDate.setMonth(newDate.getMonth() + 1);
    }
    setCurrentDate(newDate);
  };
  
  // Check if a date belongs to the displayed month (not the real-world current month)
  const isDisplayedMonth = (date: Date) => {
    return date.getMonth() === displayedMonth - 1 && date.getFullYear() === displayedYear;
  };
  
  const isToday = (date: Date) => {
    const today = new Date();
    return date.getDate() === today.getDate() && 
           date.getMonth() === today.getMonth() && 
           date.getFullYear() === today.getFullYear();
  };

  const isFutureDate = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(date);
    target.setHours(0, 0, 0, 0);
    return target.getTime() > today.getTime();
  };
  
  const getCompletionPercentage = useCallback((date: Date) => {
    // Only show progress for dates in the displayed month
    // Leading/trailing filler dates from adjacent months return 0
    if (!isDisplayedMonth(date)) return 0;
    return getHabitCompletionForDate(habits, date);
  }, [habits, displayedYear, displayedMonth]);

  const formatDayAccessibilityLabel = (date: Date, percentage: number, inMonth: boolean) => {
    const dateLabel = date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
    if (!inMonth) return dateLabel;
    return `${dateLabel}, ${Math.round(percentage)} percent done`;
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Month Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={[type.calendarStat, { color: colors.text }]}>
            {Math.round(monthStats.averageCompletion)}%
          </Text>
          <Text style={[type.caption, { color: colors.textMuted }]}>
            Average
          </Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[type.calendarStat, { color: colors.text }]}>
            {Math.round(monthStats.bestDay)}%
          </Text>
          <Text style={[type.caption, { color: colors.textMuted }]}>
            Best day
          </Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[type.calendarStat, { color: colors.text }]}>
            {monthStats.totalHabits}
          </Text>
          <Text style={[type.caption, { color: colors.textMuted }]}>
            Habits
          </Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[type.calendarStat, { color: colors.text }]}>
            {monthStats.daysWithData}
          </Text>
          <Text style={[type.caption, { color: colors.textMuted }]}>
            Active days
          </Text>
        </View>
      </View>

      <View style={[styles.divider, { backgroundColor: colors.hairline }]} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.navButton}
          onPress={() => navigateMonth('prev')}
          accessibilityRole="button"
          accessibilityLabel="Previous month"
        >
          <Ionicons name="chevron-back" size={22} color={colors.textMuted} />
        </TouchableOpacity>
        
        <Text style={[type.monthName, { color: colors.text }]}>
          {monthNames[displayedMonth - 1]} {displayedYear}
        </Text>
        
        <TouchableOpacity 
          style={styles.navButton}
          onPress={() => navigateMonth('next')}
          accessibilityRole="button"
          accessibilityLabel="Next month"
        >
          <Ionicons name="chevron-forward" size={22} color={colors.textMuted} />
        </TouchableOpacity>
      </View>

      {/* Day Headers */}
      <View style={styles.dayHeaders}>
        {dayLetters.map((day, index) => (
          <Text key={`${day}-${index}`} style={[type.caption, styles.dayHeader, { color: colors.textMuted }]}>
            {day}
          </Text>
        ))}
      </View>

      {/* Calendar Grid */}
      <View
        style={styles.calendarGrid}
        onLayout={(event) => setGridWidth(event.nativeEvent.layout.width)}
      >
        {monthDates.map((date, index) => {
          const percentage = getCompletionPercentage(date);
          const isDisplayedMonthDate = isDisplayedMonth(date);
          const isTodayDate = isToday(date);
          const isFuture = isFutureDate(date);
          const showRing = isDisplayedMonthDate && !isFuture;
          const isComplete = percentage >= 100;
          const trackColor = isTodayDate ? colors.primary : colors.hairline;
          const progressColor = isTodayDate ? colors.primary : colors.text;
          const fillColor = isTodayDate ? colors.primary : colors.text;
          const labelColor = !isDisplayedMonthDate || isFuture
            ? colors.textMuted
            : isComplete
              ? (isTodayDate ? colors.onAccent : colors.background)
              : isTodayDate
                ? colors.primary
                : colors.text;
          
          return (
            <TouchableOpacity
              key={index}
              style={styles.dateCell}
              onPress={() => isDisplayedMonthDate && onDatePress?.(date)}
              disabled={!isDisplayedMonthDate}
              accessibilityRole="button"
              accessibilityLabel={formatDayAccessibilityLabel(date, percentage, isDisplayedMonthDate)}
              accessibilityState={{ disabled: !isDisplayedMonthDate }}
            >
              <ProgressCircle
                percentage={showRing ? percentage : 0}
                size={circleSize}
                strokeWidth={3}
                trackColor={trackColor}
                progressColor={progressColor}
                fillColor={showRing && isComplete ? fillColor : undefined}
                label={date.getDate()}
                labelColor={labelColor}
                showRing={showRing}
              />
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Legend */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <ProgressCircle
            percentage={0}
            size={18}
            strokeWidth={2}
            trackColor={colors.hairline}
            progressColor={colors.text}
          />
          <Text style={[type.caption, { color: colors.textMuted }]}>None</Text>
        </View>
        <View style={styles.legendItem}>
          <ProgressCircle
            percentage={50}
            size={18}
            strokeWidth={2}
            trackColor={colors.hairline}
            progressColor={colors.text}
          />
          <Text style={[type.caption, { color: colors.textMuted }]}>Some</Text>
        </View>
        <View style={styles.legendItem}>
          <ProgressCircle
            percentage={100}
            size={18}
            strokeWidth={2}
            trackColor={colors.hairline}
            progressColor={colors.text}
            fillColor={colors.text}
          />
          <Text style={[type.caption, { color: colors.textMuted }]}>All done</Text>
        </View>
        <View style={styles.legendItem}>
          <ProgressCircle
            percentage={50}
            size={18}
            strokeWidth={2}
            trackColor={colors.primary}
            progressColor={colors.primary}
          />
          <Text style={[type.caption, { color: colors.textMuted }]}>Today</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  navButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  divider: {
    height: 1,
    marginHorizontal: 16,
  },
  dayHeaders: {
    flexDirection: 'row',
    paddingHorizontal: 8,
    paddingBottom: 8,
  },
  dayHeader: {
    flex: 1,
    textAlign: 'center',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 8,
  },
  dateCell: {
    width: '14.28%',
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 4,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
