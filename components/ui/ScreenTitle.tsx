import { type } from '@/constants/typography';
import { useTheme } from '@/context/ThemeContext';
import React from 'react';
import { StyleSheet, Text, type TextProps } from 'react-native';

type ScreenTitleProps = TextProps & {
  children: React.ReactNode;
};

export default function ScreenTitle({ children, style, ...rest }: ScreenTitleProps) {
  const { colors } = useTheme();

  return (
    <Text style={[styles.title, { color: colors.text }, style]} {...rest}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  title: {
    ...type.screenTitle,
  },
});
