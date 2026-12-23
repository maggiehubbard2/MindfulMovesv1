import { useTheme } from '@/context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';

type CheckCircleProps = {
  checked: boolean;
  onPress?: () => void;
  disabled?: boolean;
  checkmarkStyle?: StyleProp<ViewStyle>;
};

export default function CheckCircle({ checked, onPress, disabled, checkmarkStyle }: CheckCircleProps) {
  const { colors } = useTheme();

  const circle = (
    <View
      style={[
        styles.circle,
        checked
          ? { backgroundColor: colors.primary, borderColor: colors.primary }
          : { backgroundColor: 'transparent', borderColor: colors.control },
      ]}
    >
      {checked ? (
        <Animated.View style={checkmarkStyle}>
          <Ionicons name="checkmark" size={16} color={colors.onAccent} />
        </Animated.View>
      ) : null}
    </View>
  );

  if (!onPress) {
    return circle;
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={9}
      style={styles.hitTarget}
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled: !!disabled }}
    >
      {circle}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  circle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hitTarget: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
