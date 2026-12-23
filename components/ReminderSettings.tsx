import SettingsCard from '@/components/ui/SettingsCard';
import SettingsRow from '@/components/ui/SettingsRow';
import { type } from '@/constants/typography';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import {
  formatDisplayTime,
  timeStringToDate,
  dateToTimeString,
} from '@/utils/reminderSchedule';
import {
  EMPTY_PREFS,
  ensureReminderPreferences,
  setCustomReminderEnabled,
  setCustomReminderTime,
  setDailyRemindersEnabled,
  type ReminderUpdateResult,
} from '@/utils/reminderNotifications';
import type { ReminderPreferences } from '@/utils/reminderSchedule';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { Alert, Modal, Platform, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';

export default function ReminderSettings() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const [prefs, setPrefs] = useState<ReminderPreferences>(EMPTY_PREFS);
  const [ready, setReady] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [draftTime, setDraftTime] = useState(() => timeStringToDate(null));

  const refresh = useCallback(async () => {
    if (!user) {
      setReady(true);
      return;
    }
    try {
      const next = await ensureReminderPreferences(user.id);
      setPrefs(next);
    } catch (error) {
      if (__DEV__) console.warn('[reminders] settings refresh failed', error);
    } finally {
      setReady(true);
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  const applyResult = (result: ReminderUpdateResult, enabled: boolean) => {
    setPrefs(result.preferences);
    if (!result.ok) {
      Alert.alert(
        'Permission needed',
        'Notifications need to be allowed before Daily Reminders can be turned on.',
      );
      return;
    }
    if (enabled) {
      const custom = result.preferences.customReminderEnabled && result.preferences.customReminderTime
        ? ` Your extra reminder stays at ${formatDisplayTime(result.preferences.customReminderTime)}.`
        : '';
      Alert.alert(
        'Daily reminders on',
        `You'll get nudges at 9:00 AM, 2:00 PM, and 8:00 PM.${custom}`,
      );
      return;
    }
    Alert.alert(
      'Daily reminders off',
      'All habit reminders are off. Your custom time is saved for when you turn them back on.',
    );
  };

  const toggleDaily = async (enabled: boolean) => {
    if (!user) return;
    const result = await setDailyRemindersEnabled(user.id, enabled);
    applyResult(result, enabled);
  };

  const toggleCustom = async (enabled: boolean) => {
    if (!user) return;
    const next = await setCustomReminderEnabled(user.id, enabled);
    setPrefs(next);
    if (enabled) {
      Alert.alert(
        'Custom reminder on',
        `You'll also get a reminder at ${formatDisplayTime(next.customReminderTime)}.`,
      );
    } else {
      Alert.alert('Custom reminder off', 'Your three daily nudges are still on.');
    }
  };

  const saveDraftTime = async (date: Date) => {
    if (!user) return;
    const next = await setCustomReminderTime(user.id, dateToTimeString(date));
    setPrefs(next);
    Alert.alert(
      'Custom reminder updated',
      `Your extra reminder is now ${formatDisplayTime(next.customReminderTime)}.`,
    );
  };

  const openPicker = () => {
    setDraftTime(timeStringToDate(prefs.customReminderTime));
    setShowTimePicker(true);
  };

  const closePicker = () => {
    setShowTimePicker(false);
    if (Platform.OS !== 'ios') return;
    const next = dateToTimeString(draftTime);
    if (next === prefs.customReminderTime) return;
    saveDraftTime(draftTime);
  };

  return (
    <View style={styles.section}>
      <Text style={[type.settingsGroupLabel, styles.groupLabel, { color: colors.textMuted }]}>
        Reminders
      </Text>

      <SettingsCard>
        <SettingsRow
          label="Daily reminders"
          control={
            <Switch
              value={prefs.remindersEnabled}
              onValueChange={toggleDaily}
              disabled={!ready || !user}
              trackColor={{ false: colors.control, true: colors.primary }}
            />
          }
        />
        {prefs.remindersEnabled ? (
          <SettingsRow
            label="Custom reminder time"
            control={
              <View style={styles.customControls}>
                {prefs.customReminderEnabled ? (
                  <TouchableOpacity
                    onPress={openPicker}
                    style={[styles.timePill, { backgroundColor: colors.background }]}
                    accessibilityRole="button"
                    accessibilityLabel={`Custom reminder time ${formatDisplayTime(prefs.customReminderTime)}`}
                    hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
                  >
                    <Text style={[type.caption, { color: colors.text }]}>
                      {formatDisplayTime(prefs.customReminderTime)}
                    </Text>
                  </TouchableOpacity>
                ) : null}
                <Switch
                  value={prefs.customReminderEnabled}
                  onValueChange={toggleCustom}
                  trackColor={{ false: colors.control, true: colors.primary }}
                />
              </View>
            }
          />
        ) : null}
      </SettingsCard>

      {showTimePicker && (
        Platform.OS === 'ios' ? (
          <Modal visible transparent animationType="slide" onRequestClose={closePicker}>
            <View style={styles.modalOverlay}>
              <View style={[styles.timePickerModal, { backgroundColor: colors.card }]}>
                <View style={styles.timePickerHeader}>
                  <Text style={[type.sectionHeading, { color: colors.text }]}>Select Time</Text>
                  <TouchableOpacity onPress={closePicker} style={styles.closeButton}>
                    <Text style={[type.rowLabel, { color: colors.primary }]}>Done</Text>
                  </TouchableOpacity>
                </View>
                <DateTimePicker
                  value={draftTime}
                  mode="time"
                  is24Hour={false}
                  display="spinner"
                  onChange={(_event, selected) => {
                    if (selected) setDraftTime(selected);
                  }}
                  textColor={colors.text}
                />
              </View>
            </View>
          </Modal>
        ) : (
          <DateTimePicker
            value={draftTime}
            mode="time"
            is24Hour={false}
            display="default"
            onChange={(event, selected) => {
              setShowTimePicker(false);
              if (event.type === 'dismissed' || !selected) return;
              saveDraftTime(selected);
            }}
          />
        )
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  groupLabel: {
    marginBottom: 8,
    paddingHorizontal: 6,
  },
  customControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 0,
  },
  timePill: {
    minHeight: 32,
    borderRadius: 99,
    paddingHorizontal: 10,
    paddingVertical: 6,
    justifyContent: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  timePickerModal: {
    borderRadius: 20,
    padding: 20,
    width: '100%',
    maxWidth: 400,
  },
  timePickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  closeButton: {
    minHeight: 44,
    minWidth: 44,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
  },
});
