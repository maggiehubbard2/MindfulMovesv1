import { useTheme } from '@/context/ThemeContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StyleSheet, View } from 'react-native';

export default function DashboardSkeleton() {
  const { colors } = useTheme();
  const placeholder = colors.text + '15';

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.content}>
        {/* Header */}
        <View style={styles.topHeader}>
          <View style={styles.greetingContainer}>
            <View style={[styles.greetingLine, { backgroundColor: placeholder }]} />
            <View style={[styles.dateLine, { backgroundColor: placeholder }]} />
          </View>
          <View style={[styles.avatarPlaceholder, { backgroundColor: colors.card }]} />
        </View>

        {/* Weekly calendar card */}
        <View style={[styles.weekCard, { backgroundColor: colors.card }]}>
          <View style={styles.weekHeader}>
            <View style={[styles.weekArrow, { backgroundColor: placeholder }]} />
            <View style={[styles.weekTitle, { backgroundColor: placeholder }]} />
            <View style={[styles.weekArrow, { backgroundColor: placeholder }]} />
          </View>
          <View style={styles.calendarStrip}>
            {[1, 2, 3, 4, 5, 6, 7].map((i) => (
              <View key={i} style={styles.calendarDayWrap}>
                <View style={[styles.calendarLetter, { backgroundColor: placeholder }]} />
                <View style={[styles.calendarDay, { backgroundColor: placeholder }]} />
              </View>
            ))}
          </View>
        </View>

        {/* Reminder card placeholder */}
        <View style={[styles.reminderCard, { backgroundColor: placeholder }]} />

        {/* Progress heading and bar */}
        <View style={styles.progressBlock}>
          <View style={styles.progressHeader}>
            <View style={[styles.progressLabel, { backgroundColor: placeholder }]} />
            <View style={[styles.progressCount, { backgroundColor: placeholder }]} />
          </View>
          <View style={[styles.progressBar, { backgroundColor: colors.hairline }]} />
        </View>

        {/* Habit row placeholders */}
        {[1, 2, 3, 4].map((i) => (
          <View key={i} style={[styles.habitRow, { backgroundColor: colors.card }]}>
            <View style={[styles.habitCheck, { borderColor: colors.control }]} />
            <View style={styles.habitText}>
              <View style={[styles.habitName, { backgroundColor: placeholder }]} />
              <View style={[styles.habitDescription, { backgroundColor: placeholder }]} />
            </View>
          </View>
        ))}

        <View style={[styles.addHabitRow, { backgroundColor: placeholder }]} />
        </View>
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
  content: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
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
  },
  greetingLine: {
    height: 32,
    width: '70%',
    borderRadius: 6,
    marginBottom: 8,
  },
  dateLine: {
    height: 15,
    width: '50%',
    borderRadius: 4,
  },
  avatarPlaceholder: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginLeft: 16,
  },
  weekCard: {
    marginHorizontal: 16,
    marginBottom: 20,
    borderRadius: 22,
    paddingVertical: 14,
    paddingHorizontal: 8,
  },
  weekHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingHorizontal: 8,
  },
  weekArrow: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  weekTitle: {
    height: 17,
    width: 140,
    borderRadius: 4,
  },
  calendarStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  calendarDayWrap: {
    flex: 1,
    alignItems: 'center',
  },
  calendarLetter: {
    width: 10,
    height: 13,
    borderRadius: 3,
    marginBottom: 8,
  },
  calendarDay: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  reminderCard: {
    marginHorizontal: 16,
    height: 80,
    borderRadius: 16,
    marginBottom: 20,
  },
  progressBlock: {
    paddingHorizontal: 22,
    marginBottom: 16,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressLabel: {
    height: 18,
    width: 130,
    borderRadius: 4,
  },
  progressCount: {
    height: 15,
    width: 48,
    borderRadius: 4,
  },
  progressBar: {
    height: 6,
    borderRadius: 99,
  },
  habitRow: {
    marginHorizontal: 16,
    minHeight: 64,
    borderRadius: 18,
    marginBottom: 8,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  habitCheck: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
  },
  habitText: {
    flex: 1,
    gap: 6,
  },
  habitName: {
    height: 16,
    width: '55%',
    borderRadius: 4,
  },
  habitDescription: {
    height: 14,
    width: '40%',
    borderRadius: 4,
  },
  addHabitRow: {
    alignSelf: 'center',
    height: 16,
    width: 96,
    borderRadius: 4,
    marginTop: 12,
  },
});
