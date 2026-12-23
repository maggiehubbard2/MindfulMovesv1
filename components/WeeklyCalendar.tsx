import { type } from '@/constants/typography';
import { useHabits } from '@/context/HabitsContext';
import { useTheme } from '@/context/ThemeContext';
import { getWeekStartSunday } from '@/utils/date';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface WeeklyCalendarProps {
  onDatePress?: (date: Date) => void;
}

export default function WeeklyCalendar({ onDatePress }: WeeklyCalendarProps) {
  const { colors } = useTheme();
  const { selectedDate, focusTodayNonce, goToToday } = useHabits();
  const [currentWeekStart, setCurrentWeekStart] = useState(() => getWeekStartSunday(new Date()));

  const getWeekDates = (weekStart: Date): Date[] => {
    const dates: Date[] = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(weekStart);
      date.setDate(weekStart.getDate() + i);
      dates.push(date);
    }
    return dates;
  };

  const todayWeekStart = useMemo(() => getWeekStartSunday(new Date()), [currentWeekStart]);

  const canNavigateForward = useMemo(() => {
    const nextWeekStart = new Date(currentWeekStart);
    nextWeekStart.setDate(nextWeekStart.getDate() + 7);
    return nextWeekStart.getTime() <= todayWeekStart.getTime();
  }, [currentWeekStart, todayWeekStart]);

  const navigateWeek = (direction: 'prev' | 'next') => {
    if (direction === 'next' && !canNavigateForward) return;

    const newStart = new Date(currentWeekStart);
    newStart.setDate(newStart.getDate() + (direction === 'prev' ? -7 : 7));
    setCurrentWeekStart(getWeekStartSunday(newStart));
  };

  const goToCurrentWeek = () => {
    setCurrentWeekStart(getWeekStartSunday(new Date()));
  };

  useEffect(() => {
    if (focusTodayNonce === 0) return;
    setCurrentWeekStart(getWeekStartSunday(new Date()));
  }, [focusTodayNonce]);

  const isToday = (date: Date) => {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  const weekDates = getWeekDates(currentWeekStart);
  const dayLetters = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const weekStart = weekDates[0];
  const weekEnd = weekDates[6];
  const weekRangeLabel =
    weekStart.getMonth() === weekEnd.getMonth()
      ? `${weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} to ${weekEnd.getDate()}`
      : `${weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} to ${weekEnd.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;

  return (
    <View style={[styles.container, { backgroundColor: colors.card }]}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.navButton}
          onPress={() => navigateWeek('prev')}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          accessibilityRole="button"
          accessibilityLabel="Previous week"
        >
          <Ionicons name="chevron-back" size={20} color={colors.textMuted} />
        </TouchableOpacity>

        <View style={styles.weekTitleGroup}>
          <TouchableOpacity
            style={styles.weekTitleButton}
            onPress={goToCurrentWeek}
            hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
          >
            <Text style={[type.monthName, { color: colors.text }]} numberOfLines={1}>
              {weekRangeLabel}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={goToToday}
            accessibilityRole="button"
            accessibilityLabel="Go to today"
            style={styles.todayHit}
          >
            <View style={[styles.todayPill, { borderColor: colors.control }]}>
              <Text style={[type.caption, { color: colors.text }]}>Today</Text>
            </View>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.navButton}
          onPress={() => navigateWeek('next')}
          disabled={!canNavigateForward}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          accessibilityRole="button"
          accessibilityLabel="Next week"
        >
          <Ionicons
            name="chevron-forward"
            size={20}
            color={colors.textMuted}
            style={{ opacity: canNavigateForward ? 1 : 0.35 }}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.weekGrid}>
        {weekDates.map((date, index) => {
          const isTodayDate = isToday(date);
          const isSelectedDate =
            selectedDate && date.toDateString() === selectedDate.toDateString();
          const fullDateLabel = date.toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
          });

          return (
            <TouchableOpacity
              key={`${date.toISOString()}-${index}`}
              style={styles.dayCell}
              onPress={() => onDatePress?.(date)}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel={fullDateLabel}
            >
              <Text style={[type.caption, styles.dayName, { color: colors.textMuted }]}>
                {dayLetters[index]}
              </Text>

              <View
                style={[
                  styles.dayCircle,
                  {
                    backgroundColor: isSelectedDate ? colors.primary : 'transparent',
                  },
                ]}
              >
                <Text
                  style={[
                    styles.dayNumber,
                    {
                      color: isSelectedDate
                        ? colors.onAccent
                        : isTodayDate
                          ? colors.primary
                          : colors.text,
                      fontFamily: isTodayDate && !isSelectedDate
                        ? 'DMSans_700Bold'
                        : 'DMSans_600SemiBold',
                    },
                  ]}
                >
                  {date.getDate()}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 22,
    paddingVertical: 14,
    paddingHorizontal: 8,
    marginHorizontal: 16,
    marginBottom: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  navButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  weekTitleGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  weekTitleButton: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  todayHit: {
    minHeight: 44,
    justifyContent: 'center',
  },
  todayPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dayCell: {
    flex: 1,
    alignItems: 'center',
    minHeight: 44,
    paddingVertical: 4,
  },
  dayName: {
    marginBottom: 8,
  },
  dayCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayNumber: {
    fontSize: 16,
    lineHeight: 22,
  },
});
