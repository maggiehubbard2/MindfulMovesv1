import ScreenTitle from '@/components/ui/ScreenTitle';
import { type } from '@/constants/typography';
import { useTheme } from '@/context/ThemeContext';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

interface AddHabitProps {
  onAddHabit: (name: string, description?: string) => void;
}

export default function AddHabit({ onAddHabit }: AddHabitProps) {
  const { colors, isDarkMode } = useTheme();
  const insets = useSafeAreaInsets();
  const habitInputRef = useRef<TextInput>(null);
  const [habitName, setHabitName] = useState('');
  const [description, setDescription] = useState('');
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSub = Keyboard.addListener(showEvent, () => setKeyboardVisible(true));
    const hideSub = Keyboard.addListener(hideEvent, () => setKeyboardVisible(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      habitInputRef.current?.focus();
    }, 50);
    return () => clearTimeout(timeout);
  }, []);

  const handleAddHabit = () => {
    if (habitName.trim()) {
      onAddHabit(habitName.trim(), description.trim() || undefined);
      setHabitName('');
      setDescription('');
      Keyboard.dismiss();
      router.replace('/(tabs)/habits');
    }
  };

  const canSubmit = Boolean(habitName.trim());

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.screen}>
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.cancelButton}
              accessibilityRole="button"
              accessibilityLabel="Cancel adding habit"
            >
              <Text style={[type.rowLabel, { color: colors.textMuted }]}>Cancel</Text>
            </TouchableOpacity>
            <ScreenTitle>New habit</ScreenTitle>
          </View>

          <View style={[styles.formCard, { backgroundColor: colors.card }]}>
            <View style={styles.field}>
              <Text style={[type.caption, { color: colors.textMuted }]}>Habit</Text>
              <TextInput
                ref={habitInputRef}
                style={[styles.habitInput, { color: colors.text }]}
                placeholder="Read 20 minutes"
                placeholderTextColor={colors.textMuted}
                value={habitName}
                onChangeText={setHabitName}
                returnKeyType="next"
                autoFocus
                cursorColor={colors.primary}
                selectionColor={colors.primary}
              />
            </View>
            <View style={[styles.divider, { backgroundColor: colors.hairline }]} />
            <View style={styles.field}>
              <Text style={[type.caption, { color: colors.textMuted }]}>Description, optional</Text>
              <TextInput
                style={[styles.descriptionInput, { color: colors.text }]}
                placeholder="Before bed, phone away"
                placeholderTextColor={colors.textMuted}
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={3}
                cursorColor={colors.primary}
                selectionColor={colors.primary}
              />
            </View>
          </View>

          <View style={styles.spacer} />

          <View
            style={[
              styles.buttonWrap,
              { paddingBottom: keyboardVisible ? 12 : insets.bottom },
            ]}
          >
            <TouchableOpacity
              style={[
                styles.addButton,
                { backgroundColor: canSubmit ? colors.primary : colors.card },
              ]}
              onPress={handleAddHabit}
              disabled={!habitName.trim()}
              accessibilityRole="button"
              accessibilityLabel="Add habit"
            >
              <Text
                style={[
                  styles.addButtonText,
                  { color: canSubmit ? colors.onAccent : colors.textMuted },
                ]}
              >
                Add habit
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  screen: {
    flex: 1,
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
  header: {
    paddingHorizontal: 22,
    paddingTop: 4,
    paddingBottom: 16,
  },
  cancelButton: {
    minWidth: 44,
    minHeight: 44,
    alignSelf: 'flex-start',
    justifyContent: 'center',
  },
  formCard: {
    marginHorizontal: 16,
    borderRadius: 20,
    overflow: 'hidden',
  },
  field: {
    paddingHorizontal: 16,
    paddingTop: 13,
    paddingBottom: 14,
  },
  divider: {
    height: 1,
    marginLeft: 16,
  },
  habitInput: {
    marginTop: 4,
    padding: 0,
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 18,
    lineHeight: 24,
  },
  descriptionInput: {
    marginTop: 4,
    padding: 0,
    minHeight: 44,
    fontFamily: 'DMSans_400Regular',
    fontSize: 16,
    lineHeight: 22,
    textAlignVertical: 'top',
  },
  spacer: {
    flex: 1,
  },
  buttonWrap: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  addButton: {
    minHeight: 54,
    borderRadius: 99,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 16,
    lineHeight: 22,
  },
});
