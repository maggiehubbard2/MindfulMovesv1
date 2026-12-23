import { type } from '@/constants/typography';
import { useTheme } from '@/context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type SettingsRowProps = {
  label: string;
  subtitle?: string;
  value?: string;
  control?: React.ReactNode;
  showChevron?: boolean;
  onPress?: () => void;
  labelColor?: string;
};

export default function SettingsRow({
  label,
  subtitle,
  value,
  control,
  showChevron = false,
  onPress,
  labelColor,
}: SettingsRowProps) {
  const { colors } = useTheme();

  const content = (
    <>
      <View style={styles.leading}>
        <Text
          style={[type.rowLabel, { color: labelColor ?? colors.text }]}
          numberOfLines={1}
        >
          {label}
        </Text>
        {subtitle ? (
          <Text
            style={[type.description, { color: colors.textMuted }]}
            numberOfLines={1}
          >
            {subtitle}
          </Text>
        ) : null}
      </View>
      <View style={styles.trailing}>
        {value ? (
          <Text
            style={[type.dateLine, styles.value, { color: colors.textMuted }]}
            numberOfLines={1}
          >
            {value}
          </Text>
        ) : null}
        {control}
        {showChevron ? (
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        ) : null}
      </View>
    </>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={styles.row}
        accessibilityRole="button"
      >
        {content}
      </Pressable>
    );
  }

  return <View style={styles.row}>{content}</View>;
}

const styles = StyleSheet.create({
  row: {
    minHeight: 56,
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  leading: {
    flex: 1,
    justifyContent: 'center',
  },
  trailing: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 1,
  },
  value: {
    flexShrink: 1,
    textAlign: 'right',
  },
});
