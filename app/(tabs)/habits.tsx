import HabitList from '@/components/HabitList';
import HabitProgress from '@/components/ui/HabitProgress';
import ScreenTitle from '@/components/ui/ScreenTitle';
import { type } from '@/constants/typography';
import { useAuth } from '@/context/AuthContext';
import { useHabits } from '@/context/HabitsContext';
import { ThemeContextType, useTheme } from '@/context/ThemeContext';
import { useHabitLimitGate } from '@/hooks/useHabitLimitGate';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Modal, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HabitsScreen() {
  const { habits, selectedDate, setSelectedDate, toggleHabit, removeHabit, updateHabit, reorderHabits, getHabitsForDate, canEditDate } = useHabits();
  const { colors, isDarkMode }: ThemeContextType = useTheme();
  const { userProfile } = useAuth();
  const { ensureCanAddHabit } = useHabitLimitGate();
  const [showDatePicker, setShowDatePicker] = useState(false);
  
  const isAdmin = userProfile?.isAdmin === true;
  const displayHabits = getHabitsForDate(selectedDate);
  const isEditable = canEditDate(selectedDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const selectedDateNormalized = new Date(selectedDate);
  selectedDateNormalized.setHours(0, 0, 0, 0);
  const isToday = selectedDateNormalized.getTime() === today.getTime();
  const doneCount = displayHabits.filter((habit) => habit.completed).length;
  
  const formatDate = (date: Date) => {
    const options: Intl.DateTimeFormatOptions = { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    };
    return date.toLocaleDateString('en-US', options);
  };
  
  const getDateLabel = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);
    
    if (targetDate.getTime() === today.getTime()) {
      return 'Today';
    }
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    if (targetDate.getTime() === yesterday.getTime()) {
      return 'Yesterday';
    }
    return formatDate(date);
  };
  
  const canViewDate = (date: Date): boolean => {
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);
    return date <= endOfToday;
  };

  const navigateDate = (days: number) => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + days);
    newDate.setHours(0, 0, 0, 0);
    if (canViewDate(newDate)) {
      setSelectedDate(newDate);
    }
  };

  const canNavigateBack = () => {
    const prevDate = new Date(selectedDate);
    prevDate.setDate(prevDate.getDate() - 1);
    prevDate.setHours(0, 0, 0, 0);
    return true;
  };

  const canNavigateForward = () => {
    const nextDate = new Date(selectedDate);
    nextDate.setDate(nextDate.getDate() + 1);
    nextDate.setHours(0, 0, 0, 0);
    return canViewDate(nextDate);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <StatusBar style={isDarkMode ? 'light' : 'dark'} />
        <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View style={styles.headerTextContainer}>
              <ScreenTitle numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>
                {userProfile?.firstName ? `${userProfile.firstName}'s habits` : 'Your habits'}
              </ScreenTitle>
            </View>
            <TouchableOpacity
              style={[styles.addButton, { backgroundColor: colors.primary }]}
              onPress={async () => {
                if (await ensureCanAddHabit()) {
                  router.push('/addhabit');
                }
              }}
              accessibilityRole="button"
              accessibilityLabel="Add habit"
            >
              <Ionicons name="add" size={24} color={colors.onAccent} />
            </TouchableOpacity>
          </View>
        </View>
        
        {/* Date Selector */}
        <View style={[styles.dateSelector, { backgroundColor: colors.card }]}>
          <TouchableOpacity
            style={styles.dateNavButton}
            onPress={() => navigateDate(-1)}
            disabled={!canNavigateBack()}
            accessibilityRole="button"
            accessibilityLabel="Previous day"
          >
            <Ionicons 
              name="chevron-back" 
              size={20} 
              color={colors.textMuted}
              style={{ opacity: canNavigateBack() ? 1 : 0.35 }}
            />
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowDatePicker(true)}
          >
            <Text style={[type.monthName, { color: colors.text }]}>
              {getDateLabel(selectedDate)}
            </Text>
            {!isEditable && (
              <Text style={[type.caption, { color: colors.textMuted }]}>
                View only
              </Text>
            )}
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.dateNavButton}
            onPress={() => navigateDate(1)}
            disabled={!canNavigateForward()}
            accessibilityRole="button"
            accessibilityLabel="Next day"
          >
            <Ionicons 
              name="chevron-forward" 
              size={20} 
              color={colors.textMuted}
              style={{ opacity: canNavigateForward() ? 1 : 0.35 }}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.progressWrap}>
          <HabitProgress
            label="Done"
            done={doneCount}
            total={displayHabits.length}
            mutedLabel
          />
        </View>
        
        {!isEditable && (
          <View style={[styles.warningBanner, { backgroundColor: colors.card }]}>
            <Ionicons name="information-circle" size={16} color={colors.textMuted} />
            <Text style={[type.caption, styles.warningText, { color: colors.text }]}>
              {isAdmin
                ? 'Future dates cannot be edited'
                : 'You can only edit habits from today and up to 2 days prior'}
            </Text>
          </View>
        )}

        {isAdmin && isEditable && !isToday && (
          <View style={[styles.warningBanner, { backgroundColor: colors.card }]}>
            <Ionicons name="shield-checkmark" size={16} color={colors.textMuted} />
            <Text style={[type.caption, styles.warningText, { color: colors.text }]}>
              Admin mode: editing habits for {getDateLabel(selectedDate)}
            </Text>
          </View>
        )}
        
        <HabitList 
          habits={displayHabits} 
          onToggleHabit={(id) => toggleHabit(id, selectedDate)}
          onRemoveHabit={removeHabit}
          onUpdateHabit={updateHabit}
          onReorderHabits={reorderHabits}
          isEditable={isEditable}
        />
        </View>
        
        {/* Date Picker Modal */}
        <Modal
          visible={showDatePicker}
          transparent
          animationType="slide"
          onRequestClose={() => setShowDatePicker(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { backgroundColor: colors.background }]}>
              <View style={styles.modalHeader}>
                <Text style={[type.sectionHeading, { color: colors.text }]}>Select Date</Text>
                <TouchableOpacity
                  onPress={() => setShowDatePicker(false)}
                  style={styles.closeButton}
                >
                  <Ionicons name="close" size={24} color={colors.text} />
                </TouchableOpacity>
              </View>
              
              <View style={styles.dateOptions}>
                {isAdmin ? (
                  <>
                    <DateTimePicker
                      value={selectedDate}
                      mode="date"
                      display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                      maximumDate={today}
                      onChange={(event, date) => {
                        if (Platform.OS === 'android') {
                          if (event.type === 'dismissed') {
                            setShowDatePicker(false);
                            return;
                          }
                          if (date) {
                            setSelectedDate(date);
                            setShowDatePicker(false);
                          }
                          return;
                        }
                        if (date) {
                          setSelectedDate(date);
                        }
                      }}
                      style={styles.adminDatePicker}
                    />
                    {Platform.OS === 'ios' && (
                      <TouchableOpacity
                        style={[styles.doneButton, { backgroundColor: colors.primary }]}
                        onPress={() => setShowDatePicker(false)}
                      >
                        <Text style={[type.rowLabel, { color: colors.onAccent }]}>Done</Text>
                      </TouchableOpacity>
                    )}
                  </>
                ) : (
                  [-2, -1, 0].map(daysOffset => {
                    const date = new Date();
                    date.setDate(date.getDate() + daysOffset);
                    date.setHours(0, 0, 0, 0);
                    const isSelected = selectedDateNormalized.getTime() === date.getTime();
                    const canEdit = canEditDate(date);

                    return (
                      <TouchableOpacity
                        key={daysOffset}
                        style={[
                          styles.dateOption,
                          {
                            backgroundColor: isSelected ? colors.primary : colors.card,
                            borderColor: colors.hairline,
                          }
                        ]}
                        onPress={() => {
                          setSelectedDate(date);
                          setShowDatePicker(false);
                        }}
                      >
                        <Text style={[
                          type.habitName,
                          { color: isSelected ? colors.onAccent : colors.text }
                        ]}>
                          {daysOffset === 0 ? 'Today' : daysOffset === -1 ? 'Yesterday' : formatDate(date)}
                        </Text>
                        {!canEdit && (
                          <Text style={[
                            type.caption,
                            { color: isSelected ? colors.onAccent : colors.textMuted }
                          ]}>
                            View Only
                          </Text>
                        )}
                      </TouchableOpacity>
                    );
                  })
                )}
              </View>
            </View>
          </View>
        </Modal>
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
    flex: 1,
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
  header: {
    paddingHorizontal: 22,
    paddingTop: 8,
    paddingBottom: 16,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTextContainer: {
    flex: 1,
    marginRight: 12,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dateSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    borderRadius: 18,
    paddingHorizontal: 4,
    minHeight: 56,
  },
  dateNavButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    paddingVertical: 8,
  },
  progressWrap: {
    paddingHorizontal: 22,
    paddingTop: 16,
    paddingBottom: 8,
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginHorizontal: 16,
    marginTop: 8,
    borderRadius: 12,
    gap: 8,
  },
  warningText: {
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  closeButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateOptions: {
    gap: 12,
  },
  dateOption: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    minHeight: 44,
  },
  adminDatePicker: {
    width: '100%',
  },
  doneButton: {
    minHeight: 44,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
});
