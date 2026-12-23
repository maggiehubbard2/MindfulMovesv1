import { type } from '@/constants/typography';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

interface ProgressCircleProps {
  percentage: number; // 0-100
  size?: number;
  strokeWidth?: number;
  trackColor: string;
  progressColor: string;
  fillColor?: string;
  label?: string | number;
  labelColor?: string;
  showRing?: boolean;
}

export default function ProgressCircle({
  percentage,
  size = 40,
  strokeWidth = 3,
  trackColor,
  progressColor,
  fillColor,
  label,
  labelColor,
  showRing = true,
}: ProgressCircleProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(100, Math.max(0, percentage));
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (clamped / 100) * circumference;
  const isComplete = clamped >= 100 && !!fillColor;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      {showRing && isComplete ? (
        <View
          style={[
            styles.fill,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: fillColor,
            },
          ]}
        />
      ) : null}
      {showRing && !isComplete ? (
        <Svg width={size} height={size} style={styles.svg}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={trackColor}
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {clamped > 0 && (
            <Circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke={progressColor}
              strokeWidth={strokeWidth}
              fill="transparent"
              strokeDasharray={strokeDasharray}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
            />
          )}
        </Svg>
      ) : null}
      {label !== undefined ? (
        <Text style={[type.caption, styles.label, { color: labelColor }]}>
          {label}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  svg: {
    position: 'absolute',
  },
  fill: {
    position: 'absolute',
  },
  label: {
    textAlign: 'center',
  },
});
