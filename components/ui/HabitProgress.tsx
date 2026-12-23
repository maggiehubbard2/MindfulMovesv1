import { type } from '@/constants/typography';
import { useTheme } from '@/context/ThemeContext';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

type HabitProgressProps = {
  label: string;
  done: number;
  total: number;
  mutedLabel?: boolean;
  accessibilityLabel?: string;
};

export default function HabitProgress({
  label,
  done,
  total,
  mutedLabel = false,
  accessibilityLabel,
}: HabitProgressProps) {
  const { colors } = useTheme();
  const safeTotal = total > 0 ? total : 0;
  const ratio = safeTotal === 0 ? 0 : Math.min(1, Math.max(0, done / safeTotal));
  const countLabel = `${done} of ${total}`;
  const resolvedAccessibilityLabel =
    accessibilityLabel ?? `${done} of ${total} habits done`;

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={resolvedAccessibilityLabel}
      accessibilityValue={{ min: 0, max: Math.max(total, 0), now: Math.max(done, 0) }}
    >
      <View style={styles.header}>
        <Text
          style={[
            mutedLabel ? type.dateLine : type.sectionHeading,
            { color: mutedLabel ? colors.textMuted : colors.text },
          ]}
        >
          {label}
        </Text>
        <Text style={[type.dateLine, { color: colors.textMuted }]}>{countLabel}</Text>
      </View>
      <View style={[styles.track, { backgroundColor: colors.hairline }]}>
        <View
          style={[
            styles.fill,
            {
              backgroundColor: colors.primary,
              width: `${ratio * 100}%`,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  track: {
    height: 6,
    borderRadius: 99,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 99,
  },
});
